import {
  Building,
  Floor,
  NavigationEdge,
  NavigationNode,
  RouteResult,
  RouteSegment,
  RouteStep,
  SearchableLocation,
} from '../types.js';

export class RoutingError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, code = 'ROUTE_NOT_FOUND', statusCode = 404) {
    super(message);
    this.name = 'RoutingError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

interface GraphNeighbor {
  nodeId: string;
  distance: number;
  edge: NavigationEdge;
}

export interface RoutingContext {
  nodes: NavigationNode[];
  edges: NavigationEdge[];
  floors: Floor[];
  buildings: Building[];
}

/**
 * Builds an adjacency list from walkable navigation nodes and edges.
 * Edges are treated as bidirectional unless restricted by accessibleOnly.
 */
function buildAdjacencyList(
  nodes: NavigationNode[],
  edges: NavigationEdge[],
  accessibleOnly: boolean
): Map<string, GraphNeighbor[]> {
  const adj = new Map<string, GraphNeighbor[]>();
  for (const node of nodes) {
    adj.set(node.id, []);
  }

  for (const e of edges) {
    if (accessibleOnly && !e.accessible) {
      continue;
    }
    if (!adj.has(e.source_node_id) || !adj.has(e.destination_node_id)) {
      continue;
    }
    adj.get(e.source_node_id)!.push({
      nodeId: e.destination_node_id,
      distance: e.distance,
      edge: e,
    });
    adj.get(e.destination_node_id)!.push({
      nodeId: e.source_node_id,
      distance: e.distance,
      edge: e,
    });
  }

  return adj;
}

/**
 * Computes turn direction between consecutive 2D vectors on the same floor/canvas.
 */
function describeTurn(
  prev: NavigationNode,
  curr: NavigationNode,
  next: NavigationNode
): 'straight' | 'left' | 'right' {
  const v1x = curr.x_coordinate - prev.x_coordinate;
  const v1y = curr.y_coordinate - prev.y_coordinate;
  const v2x = next.x_coordinate - curr.x_coordinate;
  const v2y = next.y_coordinate - curr.y_coordinate;

  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (mag1 < 1e-3 || mag2 < 1e-3) return 'straight';

  const cross = v1x * v2y - v1y * v2x;
  const dot = v1x * v2x + v1y * v2y;
  const angle = Math.atan2(cross, dot) * (180 / Math.PI);

  if (Math.abs(angle) < 30) return 'straight';
  // Note: SVG y-axis grows downward, so positive cross product is a right turn
  return angle > 0 ? 'right' : 'left';
}

export function calculateShortestRoute(
  startLocation: SearchableLocation,
  destinationLocation: SearchableLocation,
  accessibleOnly: boolean,
  ctx: RoutingContext
): RouteResult {
  const nodeMap = new Map(ctx.nodes.map((n) => [n.id, n]));
  const floorMap = new Map(ctx.floors.map((f) => [f.id, f]));
  const buildingMap = new Map(ctx.buildings.map((b) => [b.id, b]));

  const startNodeId = startLocation.navigation_node_id;
  const endNodeId = destinationLocation.navigation_node_id;

  if (!nodeMap.has(startNodeId)) {
    throw new RoutingError(
      `Invalid starting location "${startLocation.name}".`,
      'INVALID_START',
      400
    );
  }
  if (!nodeMap.has(endNodeId)) {
    throw new RoutingError(
      `Invalid destination "${destinationLocation.name}".`,
      'INVALID_DESTINATION',
      400
    );
  }

  if (startNodeId === endNodeId) {
    const node = nodeMap.get(startNodeId)!;
    const floor = node.floor_id ? floorMap.get(node.floor_id) : undefined;
    const building = node.building_id ? buildingMap.get(node.building_id) : undefined;
    const floorName = floor?.floor_name ?? 'Outdoor Campus';
    const buildingName = building?.name ?? 'Outdoor Campus';

    return {
      distance: 0,
      estimatedTime: 0,
      unit: 'meters',
      startLocation,
      destinationLocation,
      accessibleOnly,
      path: [startNodeId],
      nodes: [node],
      segments: [
        {
          floor_id: node.floor_id,
          floor_name: floorName,
          building_id: node.building_id,
          building_name: buildingName,
          nodes: [node],
          distance: 0,
        },
      ],
      instructions: [`You are already at ${destinationLocation.name}.`],
      steps: [
        {
          stepNumber: 1,
          instruction: `You are already at ${destinationLocation.name}.`,
          distance: 0,
          floor_id: node.floor_id,
          floor_name: floorName,
          building_id: node.building_id,
          building_name: buildingName,
          nodeIds: [startNodeId],
        },
      ],
    };
  }

  const adj = buildAdjacencyList(ctx.nodes, ctx.edges, accessibleOnly);

  // Dijkstra's Shortest Path
  const distances = new Map<string, number>();
  const previous = new Map<string, { nodeId: string; edge: NavigationEdge } | null>();
  const unvisited = new Set<string>();

  for (const node of ctx.nodes) {
    distances.set(node.id, Infinity);
    previous.set(node.id, null);
    unvisited.add(node.id);
  }
  distances.set(startNodeId, 0);

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let minDist = Infinity;

    for (const id of unvisited) {
      const d = distances.get(id)!;
      if (d < minDist) {
        minDist = d;
        currentId = id;
      }
    }

    if (currentId === null || minDist === Infinity) {
      break;
    }
    if (currentId === endNodeId) {
      break;
    }

    unvisited.delete(currentId);
    const neighbors = adj.get(currentId) ?? [];

    for (const neighbor of neighbors) {
      if (!unvisited.has(neighbor.nodeId)) continue;
      const alt = minDist + neighbor.distance;
      if (alt < distances.get(neighbor.nodeId)!) {
        distances.set(neighbor.nodeId, alt);
        previous.set(neighbor.nodeId, { nodeId: currentId, edge: neighbor.edge });
      }
    }
  }

  const totalDistance = distances.get(endNodeId) ?? Infinity;
  if (totalDistance === Infinity) {
    throw new RoutingError(
      accessibleOnly
        ? `No wheelchair-accessible route available between "${startLocation.name}" and "${destinationLocation.name}". Try disabling Accessible Only mode.`
        : `No route available between "${startLocation.name}" and "${destinationLocation.name}".`,
      'NO_ROUTE_FOUND',
      404
    );
  }

  // Reconstruct node path and traversed edges
  const path: string[] = [];
  const traversedEdges: NavigationEdge[] = [];
  let cursor: string | null = endNodeId;
  while (cursor !== null) {
    path.unshift(cursor);
    const prev = previous.get(cursor);
    if (prev) {
      traversedEdges.unshift(prev.edge);
      cursor = prev.nodeId;
    } else {
      cursor = null;
    }
  }

  const nodes = path.map((id) => nodeMap.get(id)!);

  // Build segments grouped by floor_id (null = outdoor campus)
  const segments: RouteSegment[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const floor = n.floor_id ? floorMap.get(n.floor_id) : undefined;
    const building = n.building_id ? buildingMap.get(n.building_id) : undefined;
    const floorName = floor?.floor_name ?? 'Outdoor Campus';
    const buildingName = building?.name ?? 'Outdoor Campus';

    const lastSeg = segments[segments.length - 1];
    if (!lastSeg || lastSeg.floor_id !== n.floor_id) {
      segments.push({
        floor_id: n.floor_id,
        floor_name: floorName,
        building_id: n.building_id,
        building_name: buildingName,
        nodes: [n],
        distance: 0,
      });
    } else {
      const prevEdge = traversedEdges[i - 1];
      lastSeg.nodes.push(n);
      lastSeg.distance += prevEdge?.distance ?? 0;
    }
  }

  // Generate human-friendly step-by-step instructions
  const steps: RouteStep[] = [];
  const getLocationContext = (node: NavigationNode) => {
    const f = node.floor_id ? floorMap.get(node.floor_id) : undefined;
    const b = node.building_id ? buildingMap.get(node.building_id) : undefined;
    return {
      floor_id: node.floor_id,
      floor_name: f?.floor_name ?? 'Outdoor Campus',
      building_id: node.building_id,
      building_name: b?.name ?? 'Outdoor Campus',
    };
  };

  // Step 1: Starting point
  const firstCtx = getLocationContext(nodes[0]);
  steps.push({
    stepNumber: 1,
    instruction: `Start at ${startLocation.name}${
      firstCtx.floor_id ? ` (${firstCtx.building_name} — ${firstCtx.floor_name})` : ' (Outdoor Campus)'
    }.`,
    distance: 0,
    ...firstCtx,
    nodeIds: [nodes[0].id],
  });

  // Intermediate transitions & turns
  let accumulatedDist = 0;
  let segmentNodeIds: string[] = [nodes[0].id];

  for (let i = 0; i < traversedEdges.length; i++) {
    const e = traversedEdges[i];
    const fromNode = nodes[i];
    const toNode = nodes[i + 1];
    const nextNode = i + 2 < nodes.length ? nodes[i + 2] : null;
    const toCtx = getLocationContext(toNode);

    accumulatedDist += e.distance;
    segmentNodeIds.push(toNode.id);

    if (e.edge_type === 'stairs' || e.edge_type === 'elevator') {
      const fromFloor = fromNode.floor_id ? floorMap.get(fromNode.floor_id) : undefined;
      const toFloor = toNode.floor_id ? floorMap.get(toNode.floor_id) : undefined;
      const goingUp = (toFloor?.floor_number ?? 0) > (fromFloor?.floor_number ?? 0);
      const via = e.edge_type === 'elevator' ? 'elevator' : 'staircase';

      steps.push({
        stepNumber: steps.length + 1,
        instruction: `Take the ${via} ${goingUp ? 'up' : 'down'} to ${toCtx.floor_name}.`,
        distance: Math.round(accumulatedDist),
        ...toCtx,
        nodeIds: [...segmentNodeIds],
        transitionType: e.edge_type,
      });
      accumulatedDist = 0;
      segmentNodeIds = [toNode.id];
      continue;
    }

    if (e.edge_type === 'entrance') {
      const enteringBuilding = fromNode.floor_id === null && toNode.floor_id !== null;
      steps.push({
        stepNumber: steps.length + 1,
        instruction: enteringBuilding
          ? `Enter ${toCtx.building_name} via ${toNode.label}.`
          : `Exit ${getLocationContext(fromNode).building_name} onto the campus walkway (${toNode.label}).`,
        distance: Math.round(accumulatedDist),
        ...toCtx,
        nodeIds: [...segmentNodeIds],
        transitionType: 'entrance',
      });
      accumulatedDist = 0;
      segmentNodeIds = [toNode.id];
      continue;
    }

    // Check if there is a notable turn or landmark along the same floor
    if (nextNode && fromNode.floor_id === toNode.floor_id && toNode.floor_id === nextNode.floor_id) {
      const nextEdge = traversedEdges[i + 1];
      if (nextEdge && (nextEdge.edge_type === 'corridor' || nextEdge.edge_type === 'outdoor')) {
        const turn = describeTurn(fromNode, toNode, nextNode);
        if (turn !== 'straight' || toNode.node_type === 'landmark' || toNode.node_type === 'intersection') {
          const actionText =
            turn === 'straight'
              ? `Continue straight past ${toNode.label}`
              : `Turn ${turn} at ${toNode.label}`;
          steps.push({
            stepNumber: steps.length + 1,
            instruction: `${actionText} (${Math.round(accumulatedDist)} m).`,
            distance: Math.round(accumulatedDist),
            ...toCtx,
            nodeIds: [...segmentNodeIds],
            transitionType: e.edge_type === 'outdoor' ? 'outdoor' : undefined,
          });
          accumulatedDist = 0;
          segmentNodeIds = [toNode.id];
        }
      }
    }
  }

  // Final arrival step
  const lastNode = nodes[nodes.length - 1];
  const lastCtx = getLocationContext(lastNode);
  steps.push({
    stepNumber: steps.length + 1,
    instruction: `Arrive at ${destinationLocation.name}${
      accumulatedDist > 0 ? ` (${Math.round(accumulatedDist)} m)` : ''
    }.`,
    distance: Math.round(accumulatedDist),
    ...lastCtx,
    nodeIds: segmentNodeIds.length > 0 ? segmentNodeIds : [lastNode.id],
  });

  const roundedDistance = Math.round(totalDistance * 10) / 10;
  // Average campus walking speed ~75 meters/minute (~4.5 km/h), minimum 1 min if distance > 0
  const estimatedTime = Math.max(1, Math.ceil(roundedDistance / 75));

  return {
    distance: roundedDistance,
    estimatedTime,
    unit: 'meters',
    startLocation,
    destinationLocation,
    accessibleOnly,
    path,
    nodes,
    segments,
    instructions: steps.map((s) => s.instruction),
    steps,
  };
}
