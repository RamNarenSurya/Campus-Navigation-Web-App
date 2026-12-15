-- Campus Navigator PostgreSQL Schema
-- Matches Section 9 of spec.md with supporting indexes and spatial/floor-plan metadata

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS buildings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(16) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  latitude DECIMAL(9, 6) NOT NULL,
  longitude DECIMAL(9, 6) NOT NULL,
  departments TEXT[] DEFAULT '{}',
  map_x FLOAT NOT NULL DEFAULT 0,
  map_y FLOAT NOT NULL DEFAULT 0,
  map_width FLOAT NOT NULL DEFAULT 100,
  map_height FLOAT NOT NULL DEFAULT 80,
  accent_color VARCHAR(16) NOT NULL DEFAULT '#2563EB',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS floors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  floor_number INTEGER NOT NULL,
  floor_name VARCHAR(80) NOT NULL,
  floor_plan_url TEXT NOT NULL,
  width FLOAT NOT NULL DEFAULT 900,
  height FLOAT NOT NULL DEFAULT 560,
  UNIQUE (building_id, floor_number)
);

CREATE TABLE IF NOT EXISTS navigation_nodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  floor_id UUID REFERENCES floors(id) ON DELETE CASCADE,
  node_type VARCHAR(40) NOT NULL, -- 'corridor' | 'intersection' | 'entrance' | 'stairs' | 'elevator' | 'landmark' | 'parking' | 'room_door'
  label VARCHAR(150),
  x_coordinate FLOAT NOT NULL,
  y_coordinate FLOAT NOT NULL
);

CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
  room_number VARCHAR(32) NOT NULL,
  room_name VARCHAR(150) NOT NULL,
  room_type VARCHAR(50) NOT NULL, -- 'classroom' | 'lab' | 'faculty' | 'department' | 'library' | 'cafeteria' | 'auditorium' | 'restroom' | 'admin' | 'parking' | 'emergency_exit' | 'entrance' | 'lobby'
  x_coordinate FLOAT NOT NULL,
  y_coordinate FLOAT NOT NULL,
  width FLOAT NOT NULL DEFAULT 100,
  height FLOAT NOT NULL DEFAULT 80,
  navigation_node_id UUID REFERENCES navigation_nodes(id) ON DELETE SET NULL,
  accessible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS navigation_edges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_node_id UUID NOT NULL REFERENCES navigation_nodes(id) ON DELETE CASCADE,
  destination_node_id UUID NOT NULL REFERENCES navigation_nodes(id) ON DELETE CASCADE,
  distance FLOAT NOT NULL,
  edge_type VARCHAR(40) NOT NULL, -- 'corridor' | 'outdoor' | 'stairs' | 'elevator' | 'entrance'
  accessible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_floors_building ON floors(building_id);
CREATE INDEX IF NOT EXISTS idx_rooms_floor ON rooms(floor_id);
CREATE INDEX IF NOT EXISTS idx_rooms_type ON rooms(room_type);
CREATE INDEX IF NOT EXISTS idx_nodes_floor ON navigation_nodes(floor_id);
CREATE INDEX IF NOT EXISTS idx_edges_source ON navigation_edges(source_node_id);
CREATE INDEX IF NOT EXISTS idx_edges_dest ON navigation_edges(destination_node_id);
