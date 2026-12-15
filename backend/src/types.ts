export type RoomType =
  | 'classroom'
  | 'lab'
  | 'faculty'
  | 'department'
  | 'library'
  | 'cafeteria'
  | 'auditorium'
  | 'restroom'
  | 'admin'
  | 'parking'
  | 'emergency_exit'
  | 'entrance'
  | 'lobby';

export type NodeType =
  | 'corridor'
  | 'intersection'
  | 'entrance'
  | 'stairs'
  | 'elevator'
  | 'landmark'
  | 'parking'
  | 'room_door';

export type EdgeType = 'corridor' | 'outdoor' | 'stairs' | 'elevator' | 'entrance';

export interface Building {
  id: string;
  code: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  departments: string[];
  map_x: number;
  map_y: number;
  map_width: number;
  map_height: number;
  accent_color: string;
  created_at: string;
}

export interface CorridorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Floor {
  id: string;
  building_id: string;
  floor_number: number;
  floor_name: string;
  floor_plan_url: string;
  width: number;
  height: number;
  corridors: CorridorRect[];
}

export interface Room {
  id: string;
  floor_id: string;
  room_number: string;
  room_name: string;
  room_type: RoomType;
  x_coordinate: number;
  y_coordinate: number;
  width: number;
  height: number;
  navigation_node_id: string;
  accessible: boolean;
  description?: string;
}

export interface NavigationNode {
  id: string;
  floor_id: string | null; // null means outdoor campus map
  building_id: string | null;
  node_type: NodeType;
  label: string;
  x_coordinate: number;
  y_coordinate: number;
}

export interface NavigationEdge {
  id: string;
  source_node_id: string;
  destination_node_id: string;
  distance: number; // meters
  edge_type: EdgeType;
  accessible: boolean;
}

export interface SearchableLocation {
  id: string;
  kind: 'room' | 'building' | 'landmark';
  name: string;
  subtitle: string;
  room_number?: string;
  room_type?: RoomType | 'landmark' | 'building';
  building_id?: string;
  building_name?: string;
  floor_id?: string | null;
  floor_name?: string;
  floor_number?: number;
  navigation_node_id: string;
  accessible: boolean;
}

export interface RouteStep {
  stepNumber: number;
  instruction: string;
  distance: number;
  floor_id: string | null;
  floor_name: string;
  building_id: string | null;
  building_name: string;
  nodeIds: string[];
  transitionType?: 'stairs' | 'elevator' | 'entrance' | 'outdoor';
}

export interface RouteSegment {
  floor_id: string | null;
  floor_name: string;
  building_id: string | null;
  building_name: string;
  nodes: NavigationNode[];
  distance: number;
}

export interface RouteResult {
  distance: number;
  estimatedTime: number; // minutes (rounded up / 1 decimal)
  unit: 'meters';
  startLocation: SearchableLocation;
  destinationLocation: SearchableLocation;
  accessibleOnly: boolean;
  path: string[];
  nodes: NavigationNode[];
  segments: RouteSegment[];
  instructions: string[];
  steps: RouteStep[];
}
