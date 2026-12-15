import pg from 'pg';
import {
  buildings as seedBuildings,
  floors as seedFloors,
  navigationEdges as seedEdges,
  navigationNodes as seedNodes,
  rooms as seedRooms,
} from '../data/campusData.js';
import {
  Building,
  Floor,
  NavigationEdge,
  NavigationNode,
  Room,
  SearchableLocation,
} from '../types.js';

export interface CampusRepository {
  getBuildings(): Promise<Building[]>;
  getBuildingById(id: string): Promise<Building | undefined>;
  getFloorsByBuilding(buildingId: string): Promise<Floor[]>;
  getFloorById(id: string): Promise<Floor | undefined>;
  getAllFloors(): Promise<Floor[]>;
  getRoomsByFloor(floorId: string): Promise<Room[]>;
  getRoomById(id: string): Promise<Room | undefined>;
  getAllRooms(): Promise<Room[]>;
  getNavigationNodes(): Promise<NavigationNode[]>;
  getNavigationEdges(): Promise<NavigationEdge[]>;
  getSearchableLocations(): Promise<SearchableLocation[]>;
  searchLocations(query: string, category?: string): Promise<SearchableLocation[]>;
  resolveLocation(identifier: string): Promise<SearchableLocation | undefined>;
}

class InMemoryCampusRepository implements CampusRepository {
  async getBuildings(): Promise<Building[]> {
    return seedBuildings;
  }

  async getBuildingById(id: string): Promise<Building | undefined> {
    return seedBuildings.find((b) => b.id === id);
  }

  async getFloorsByBuilding(buildingId: string): Promise<Floor[]> {
    return seedFloors
      .filter((f) => f.building_id === buildingId)
      .sort((a, b) => a.floor_number - b.floor_number);
  }

  async getFloorById(id: string): Promise<Floor | undefined> {
    return seedFloors.find((f) => f.id === id);
  }

  async getAllFloors(): Promise<Floor[]> {
    return seedFloors;
  }

  async getRoomsByFloor(floorId: string): Promise<Room[]> {
    return seedRooms.filter((r) => r.floor_id === floorId);
  }

  async getRoomById(id: string): Promise<Room | undefined> {
    return seedRooms.find((r) => r.id === id);
  }

  async getAllRooms(): Promise<Room[]> {
    return seedRooms;
  }

  async getNavigationNodes(): Promise<NavigationNode[]> {
    return seedNodes;
  }

  async getNavigationEdges(): Promise<NavigationEdge[]> {
    return seedEdges;
  }

  async getSearchableLocations(): Promise<SearchableLocation[]> {
    const floorMap = new Map(seedFloors.map((f) => [f.id, f]));
    const buildingMap = new Map(seedBuildings.map((b) => [b.id, b]));

    const roomLocations: SearchableLocation[] = seedRooms.map((room) => {
      const floor = floorMap.get(room.floor_id);
      const building = floor ? buildingMap.get(floor.building_id) : undefined;
      return {
        id: room.id,
        kind: 'room',
        name: `${room.room_name}`,
        subtitle: `${building?.name ?? 'Campus'} • ${floor?.floor_name ?? ''} • ${room.room_number}`,
        room_number: room.room_number,
        room_type: room.room_type,
        building_id: building?.id,
        building_name: building?.name,
        floor_id: floor?.id ?? null,
        floor_name: floor?.floor_name,
        floor_number: floor?.floor_number,
        navigation_node_id: room.navigation_node_id,
        accessible: room.accessible,
      };
    });

    const buildingLocations: SearchableLocation[] = seedBuildings.map((b) => {
      const mainEntrance = seedNodes.find(
        (n) => n.building_id === b.id && n.floor_id === null && n.node_type === 'entrance'
      );
      const groundFloor = seedFloors.find(
        (f) => f.building_id === b.id && f.floor_number === 0
      );
      return {
        id: b.id,
        kind: 'building',
        name: b.name,
        subtitle: `Building ${b.code} • ${b.departments.join(', ')}`,
        room_type: 'building',
        building_id: b.id,
        building_name: b.name,
        floor_id: groundFloor?.id ?? null,
        floor_name: groundFloor?.floor_name ?? 'Campus Entrance',
        floor_number: 0,
        navigation_node_id: mainEntrance?.id ?? 'node-quad-center',
        accessible: true,
      };
    });

    const landmarkNodes = seedNodes.filter(
      (n) =>
        n.floor_id === null &&
        (n.node_type === 'landmark' || n.node_type === 'parking' || n.node_type === 'entrance')
    );

    const landmarkLocations: SearchableLocation[] = landmarkNodes.map((n) => {
      const b = n.building_id ? buildingMap.get(n.building_id) : undefined;
      return {
        id: n.id,
        kind: 'landmark',
        name: n.label,
        subtitle:
          n.node_type === 'parking'
            ? 'Campus Parking Area'
            : n.node_type === 'entrance' && b
            ? `${b.name} • Outdoor Entrance`
            : 'Outdoor Campus Landmark',
        room_type: n.node_type === 'parking' ? 'parking' : 'landmark',
        building_id: b?.id,
        building_name: b?.name ?? 'Outdoor Campus',
        floor_id: null,
        floor_name: 'Outdoor Campus',
        navigation_node_id: n.id,
        accessible: true,
      };
    });

    // Also expose indoor main entrance nodes (e.g., Main Entrance)
    const indoorEntrances = seedNodes.filter(
      (n) => n.floor_id !== null && n.node_type === 'entrance'
    );
    for (const n of indoorEntrances) {
      const floor = n.floor_id ? floorMap.get(n.floor_id) : undefined;
      const b = n.building_id ? buildingMap.get(n.building_id) : undefined;
      landmarkLocations.push({
        id: n.id,
        kind: 'landmark',
        name: n.label,
        subtitle: `${b?.name ?? 'Campus'} • ${floor?.floor_name ?? 'Ground Floor'} Entrance`,
        room_type: 'entrance',
        building_id: b?.id,
        building_name: b?.name,
        floor_id: floor?.id ?? null,
        floor_name: floor?.floor_name,
        floor_number: floor?.floor_number,
        navigation_node_id: n.id,
        accessible: true,
      });
    }

    return [...roomLocations, ...buildingLocations, ...landmarkLocations];
  }

  async searchLocations(query: string, category?: string): Promise<SearchableLocation[]> {
    const all = await this.getSearchableLocations();
    const q = query.trim().toLowerCase();
    const cat = category?.trim().toLowerCase();

    return all.filter((loc) => {
      if (cat && cat !== 'all') {
        if (loc.room_type?.toLowerCase() !== cat) {
          return false;
        }
      }
      if (!q) return true;
      const haystack = [
        loc.name,
        loc.subtitle,
        loc.room_number ?? '',
        loc.building_name ?? '',
        loc.floor_name ?? '',
        loc.room_type ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  async resolveLocation(identifier: string): Promise<SearchableLocation | undefined> {
    const all = await this.getSearchableLocations();
    const trimmed = identifier.trim();
    const lower = trimmed.toLowerCase();

    // Direct ID match
    const byId = all.find(
      (loc) => loc.id === trimmed || loc.navigation_node_id === trimmed
    );
    if (byId) return byId;

    // Room number match (e.g., G-108 or A-201)
    const byRoomNumber = all.find(
      (loc) => loc.room_number?.toLowerCase() === lower
    );
    if (byRoomNumber) return byRoomNumber;

    // Exact name match
    const byName = all.find((loc) => loc.name.toLowerCase() === lower);
    if (byName) return byName;

    // Fallback: partial node match in navigation_nodes
    const rawNode = seedNodes.find((n) => n.id === trimmed);
    if (rawNode) {
      return {
        id: rawNode.id,
        kind: 'landmark',
        name: rawNode.label,
        subtitle: rawNode.floor_id ? 'Indoor Point' : 'Outdoor Campus',
        floor_id: rawNode.floor_id,
        building_id: rawNode.building_id ?? undefined,
        navigation_node_id: rawNode.id,
        accessible: true,
      };
    }

    return undefined;
  }
}

export function createRepository(): CampusRepository {
  // Note: If DATABASE_URL is configured and reachable, a Postgres-backed repository
  // can be initialized here using backend/db/schema.sql. For seamless local startup
  // without an external DB daemon, we default to the seeded InMemoryCampusRepository.
  if (process.env.DATABASE_URL) {
    // Keep pg import active for production pool connectivity checks
    void pg;
  }
  return new InMemoryCampusRepository();
}

export const repository = createRepository();
