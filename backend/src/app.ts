import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { repository } from './db/repository.js';
import { calculateShortestRoute, RoutingError } from './routing/dijkstra.js';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'campus-navigator-api' });
  });

  // GET /api/buildings — Get all buildings (with summary floor count)
  app.get('/api/buildings', async (_req, res, next) => {
    try {
      const [buildings, floors] = await Promise.all([
        repository.getBuildings(),
        repository.getAllFloors(),
      ]);
      const enriched = buildings.map((b) => ({
        ...b,
        floorCount: floors.filter((f) => f.building_id === b.id).length,
      }));
      res.json(enriched);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/buildings/:id — Get building details
  app.get('/api/buildings/:id', async (req, res, next) => {
    try {
      const building = await repository.getBuildingById(req.params.id);
      if (!building) {
        res.status(404).json({ error: 'Building not found', code: 'BUILDING_NOT_FOUND' });
        return;
      }
      const floors = await repository.getFloorsByBuilding(building.id);
      const allRooms = await repository.getAllRooms();
      const floorIds = new Set(floors.map((f) => f.id));
      const buildingRooms = allRooms.filter((r) => floorIds.has(r.floor_id));

      res.json({
        ...building,
        floors,
        roomCount: buildingRooms.length,
        facilities: Array.from(new Set(buildingRooms.map((r) => r.room_type))),
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/buildings/:id/floors — Get building floors
  app.get('/api/buildings/:id/floors', async (req, res, next) => {
    try {
      const building = await repository.getBuildingById(req.params.id);
      if (!building) {
        res.status(404).json({ error: 'Building not found', code: 'BUILDING_NOT_FOUND' });
        return;
      }
      const floors = await repository.getFloorsByBuilding(building.id);
      res.json(floors);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/floors/:id — Get floor details (including rooms & floor nodes)
  app.get('/api/floors/:id', async (req, res, next) => {
    try {
      const floor = await repository.getFloorById(req.params.id);
      if (!floor) {
        res.status(404).json({ error: 'Floor plan data not found', code: 'FLOOR_NOT_FOUND' });
        return;
      }
      const [building, rooms, allNodes] = await Promise.all([
        repository.getBuildingById(floor.building_id),
        repository.getRoomsByFloor(floor.id),
        repository.getNavigationNodes(),
      ]);
      const nodes = allNodes.filter((n) => n.floor_id === floor.id);
      res.json({
        ...floor,
        building,
        rooms,
        nodes,
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/floors/:id/rooms — Get floor rooms
  app.get('/api/floors/:id/rooms', async (req, res, next) => {
    try {
      const floor = await repository.getFloorById(req.params.id);
      if (!floor) {
        res.status(404).json({ error: 'Floor not found', code: 'FLOOR_NOT_FOUND' });
        return;
      }
      const rooms = await repository.getRoomsByFloor(floor.id);
      res.json(rooms);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/rooms/:id — Get room information
  app.get('/api/rooms/:id', async (req, res, next) => {
    try {
      const room = await repository.getRoomById(req.params.id);
      if (!room) {
        res.status(404).json({ error: 'Room not found', code: 'ROOM_NOT_FOUND' });
        return;
      }
      const floor = await repository.getFloorById(room.floor_id);
      const building = floor ? await repository.getBuildingById(floor.building_id) : undefined;
      res.json({ ...room, floor, building });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/locations/search?q=&category= — Search campus locations
  app.get('/api/locations/search', async (req, res, next) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const results = await repository.searchLocations(q, category);
      res.json(results);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/campus-map — Outdoor campus map graph & landmarks
  app.get('/api/campus-map', async (_req, res, next) => {
    try {
      const [buildings, floors, allNodes, allEdges] = await Promise.all([
        repository.getBuildings(),
        repository.getAllFloors(),
        repository.getNavigationNodes(),
        repository.getNavigationEdges(),
      ]);
      const outdoorNodes = allNodes.filter((n) => n.floor_id === null);
      const outdoorNodeIds = new Set(outdoorNodes.map((n) => n.id));
      const outdoorEdges = allEdges.filter(
        (e) =>
          outdoorNodeIds.has(e.source_node_id) &&
          outdoorNodeIds.has(e.destination_node_id)
      );
      res.json({
        width: 1000,
        height: 640,
        buildings: buildings.map((b) => ({
          ...b,
          floorCount: floors.filter((f) => f.building_id === b.id).length,
          defaultFloorId: floors.find((f) => f.building_id === b.id && f.floor_number === 0)?.id,
        })),
        nodes: outdoorNodes,
        edges: outdoorEdges,
      });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/routes — Calculate shortest route
  app.post('/api/routes', async (req, res, next) => {
    try {
      const { start, destination, accessibleOnly = false } = req.body ?? {};
      if (!start || typeof start !== 'string') {
        res.status(400).json({
          error: 'Please select a valid starting location.',
          code: 'INVALID_START',
        });
        return;
      }
      if (!destination || typeof destination !== 'string') {
        res.status(400).json({
          error: 'Please select a valid destination.',
          code: 'INVALID_DESTINATION',
        });
        return;
      }

      const [startLoc, destLoc] = await Promise.all([
        repository.resolveLocation(start),
        repository.resolveLocation(destination),
      ]);

      if (!startLoc) {
        res.status(404).json({
          error: `Starting location "${start}" could not be found.`,
          code: 'START_NOT_FOUND',
        });
        return;
      }
      if (!destLoc) {
        res.status(404).json({
          error: `Destination "${destination}" could not be found.`,
          code: 'DESTINATION_NOT_FOUND',
        });
        return;
      }

      const [nodes, edges, floors, buildings] = await Promise.all([
        repository.getNavigationNodes(),
        repository.getNavigationEdges(),
        repository.getAllFloors(),
        repository.getBuildings(),
      ]);

      const route = calculateShortestRoute(startLoc, destLoc, Boolean(accessibleOnly), {
        nodes,
        edges,
        floors,
        buildings,
      });

      res.json(route);
    } catch (err) {
      if (err instanceof RoutingError) {
        res.status(err.statusCode).json({ error: err.message, code: err.code });
        return;
      }
      next(err);
    }
  });

  // Serve built frontend bundle in production (e.g., Render single Web Service)
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const frontendDist = path.resolve(__dirname, '../../frontend/dist');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
  });

  return app;
}
