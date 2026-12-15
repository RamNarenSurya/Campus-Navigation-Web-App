Campus Navigation Web App — Product Specification
1. Project Overview
Project Name

Campus Navigator

Description

Campus Navigator is a responsive web application designed to help students, faculty, staff, and visitors navigate a university or college campus with ease.

The application provides interactive campus maps and floor plans, allowing users to select their starting location and destination. It calculates the shortest available route and dynamically highlights the path on the floor plan.

Users can follow clear, step-by-step navigation instructions to locate classrooms, laboratories, offices, libraries, auditoriums, restrooms, and other campus facilities.

Primary Goal

Build an intuitive, accessible, and mobile-friendly campus navigation system that simplifies indoor and outdoor navigation.

2. Objectives
Provide interactive campus maps and building floor plans.
Allow users to select a starting point and destination.
Calculate and display the shortest available route.
Dynamically highlight the selected route.
Provide step-by-step navigation instructions.
Support navigation between different floors.
Make campus locations searchable.
Deliver a seamless experience across desktop, tablet, and mobile devices.
3. Target Users
Students navigating unfamiliar campus buildings.
Faculty members locating classrooms and offices.
Visitors attending campus events.
Administrative staff locating facilities.
New students exploring the campus.
4. Core Features
4.1 Interactive Campus Map

Display an interactive overview of the campus.

Requirements:

Display buildings, roads, walkways, parking areas, and important facilities.
Allow users to zoom in and out.
Support map panning and dragging.
Make buildings clickable.
Display building names when selected.
Allow users to open individual building floor plans.
Provide visual indicators for important campus locations.
4.2 Interactive Floor Plans

Each building should have an interactive floor plan.

Requirements:

Display rooms, corridors, staircases, elevators, entrances, and exits.
Support multiple floors.
Allow users to select rooms directly from the floor plan.
Highlight selected rooms.
Display room numbers and names.
Provide clear visual distinctions between different room types.
Allow users to switch between floors.

Floor selection example:

Ground Floor
First Floor
Second Floor
Third Floor
4.3 Starting Point Selection

Users must be able to select their starting location.

Input options:

Search for a room or facility.
Select a location directly on the floor plan.
Choose a building entrance.
Select a predefined landmark.
Use current location if location permissions and positioning are available.
4.4 Destination Selection

Users must be able to select their desired destination.

Requirements:

Provide an autocomplete search field.
Support searching by room number.
Support searching by room name.
Support searching by building name.
Support searching by facility category.
Show matching results while typing.
Allow direct selection from the floor plan.
4.5 Shortest Route Calculation

The application must calculate the shortest available route between the selected starting point and destination.

Functional requirements:

Calculate the shortest path using a graph-based routing algorithm.
Use Dijkstra's algorithm or A* pathfinding.
Represent walkable paths as nodes and edges.
Consider corridors, intersections, entrances, stairs, and elevators.
Support navigation across multiple floors.
Avoid inaccessible or restricted areas.
Recalculate the route whenever the start or destination changes.

Route visualization:

Highlight the recommended route using a distinct color.
Display the starting point with a green marker.
Display the destination with a red marker.
Show directional arrows along the route.
Highlight the selected route independently from other map elements.
4.6 Step-by-Step Navigation

After calculating the route, display clear navigation instructions.

Example:

Navigation: Main Building — Ground Floor

Start at the Main Entrance.
Walk straight through the entrance lobby.
Turn right at the reception area.
Continue down the main corridor.
Pass Room G-102.
Turn left at the staircase.
Destination: Room G-108.

Requirements:

Generate instructions based on the calculated path.
Display directions in sequential order.
Include floor transition instructions.
Highlight the corresponding path segment when an instruction is selected.
Display estimated walking distance.
Display estimated walking time.
Allow users to move between navigation steps.
4.7 Multi-Floor Navigation

The application must support routes between different floors and buildings.

Requirements:

Detect when the destination is on another floor.
Identify available stairs and elevators.
Display floor transition instructions.
Automatically switch the displayed floor plan when appropriate.
Maintain route continuity between floors.
Display the next floor's route segment clearly.
4.8 Search and Discovery

Provide a centralized search feature.

Users should be able to search for:

Classrooms
Laboratories
Faculty rooms
Departments
Libraries
Cafeterias
Auditoriums
Restrooms
Administrative offices
Parking areas
Emergency exits

Search results should display the location name, building, floor, and room number where applicable.

5. UI/UX Design Requirements
5.1 Design Philosophy

The interface should be:

Clean and minimal.
Modern and professional.
Easy to understand.
Visually consistent.
Accessible to users of different technical skill levels.
Optimized for both desktop and mobile devices.
5.2 Color Palette

Suggested color system:

Element	Color
Primary	#2563EB
Secondary	#0F172A
Background	#F8FAFC
Surface	#FFFFFF
Route Highlight	#2563EB
Starting Point	#16A34A
Destination	#DC2626
Secondary Text	#64748B
Borders	#E2E8F0
5.3 Typography

Recommended fonts:

Inter
Roboto
Poppins

Use a clear typographic hierarchy for headings, labels, navigation instructions, and map information.

5.4 Main Application Layout

Desktop layout:

Top navigation bar with application logo and search.
Left sidebar containing navigation controls.
Main content area displaying the interactive map or floor plan.
Right-side or bottom navigation panel containing route instructions.

Mobile layout:

Compact top navigation bar.
Search input at the top.
Full-screen interactive map.
Bottom sheet containing starting point, destination, and route instructions.
Floating map controls for zooming and location centering.
5.5 Navigation Panel

Include:

Starting location input.
Destination input.
Swap locations button.
Find Route button.
Clear Route button.
Distance information.
Estimated travel time.
Step-by-step directions.
6. Application Pages
Page 1: Home / Campus Overview

Purpose: Introduce users to the campus navigation system.

Components:

Application logo.
Search bar.
Campus overview map.
Building markers.
Popular destinations.
Navigation shortcut.
Page 2: Building Details

Purpose: Display detailed information about a selected building.

Components:

Building name.
Building description.
Available floors.
Department information.
Important facilities.
Open floor plan button.
Page 3: Interactive Floor Plan

Purpose: Allow users to explore and navigate individual floors.

Components:

Floor selector.
Interactive floor plan.
Room markers.
Searchable room list.
Start and destination selection.
Route highlighting.
Zoom and pan controls.
Page 4: Navigation Results

Purpose: Guide users from their starting location to their destination.

Components:

Highlighted route.
Start and destination markers.
Total walking distance.
Estimated walking time.
Step-by-step directions.
Floor transition information.
Back and reset controls.
Page 5: Search Results

Purpose: Help users find campus locations quickly.

Components:

Search input.
Category filters.
Matching locations.
Building and floor details.
Navigate to location action.
7. Functional Requirements
ID	Requirement	Priority
FR-01	Display interactive campus map	High
FR-02	Display interactive building floor plans	High
FR-03	Select starting location	High
FR-04	Select destination	High
FR-05	Search rooms and facilities	High
FR-06	Calculate shortest route	High
FR-07	Dynamically highlight route	High
FR-08	Display navigation instructions	High
FR-09	Support multiple floors	High
FR-10	Calculate estimated distance and time	Medium
FR-11	Support map zoom and pan	Medium
FR-12	Support mobile responsiveness	High
FR-13	Support accessible navigation	High
FR-14	Recalculate routes when selections change	High
8. Technical Architecture
8.1 Recommended Technology Stack

Frontend:

React.js
TypeScript
Tailwind CSS
React Router
Zustand or Context API

Interactive Maps and Floor Plans:

SVG-based floor plans for precise room selection and route rendering.
React SVG components for interactive room elements.
Leaflet or MapLibre GL for outdoor campus maps.
Optional Canvas rendering for large or complex maps.

Backend:

Node.js
Express.js

Database:

PostgreSQL
PostGIS (optional for geographical campus data)

APIs:

REST API
JSON-based location and route data.
8.2 Suggested Architecture
text
Campus Navigator
│
├── Frontend (React + TypeScript)
│   ├── Home Page
│   ├── Campus Map
│   ├── Building Explorer
│   ├── Interactive Floor Plan
│   ├── Location Search
│   └── Navigation Panel
│
├── Backend (Node.js + Express)
│   ├── Location API
│   ├── Building API
│   ├── Floor API
│   ├── Room API
│   └── Routing API
│
├── Database (PostgreSQL)
│   ├── Buildings
│   ├── Floors
│   ├── Rooms
│   ├── Navigation Nodes
│   └── Navigation Edges
│
└── Routing Engine
    ├── Graph Construction
    ├── Dijkstra / A* Algorithm
    ├── Route Optimization
    └── Instruction Generation

9. Database Design
9.1 Buildings Table
Field	Type
id	UUID
name	VARCHAR
description	TEXT
latitude	DECIMAL
longitude	DECIMAL
created_at	TIMESTAMP
9.2 Floors Table
Field	Type
id	UUID
building_id	UUID
floor_number	INTEGER
floor_name	VARCHAR
floor_plan_url	TEXT
9.3 Rooms Table
Field	Type
id	UUID
floor_id	UUID
room_number	VARCHAR
room_name	VARCHAR
room_type	VARCHAR
x_coordinate	FLOAT
y_coordinate	FLOAT
9.4 Navigation Nodes Table
Field	Type
id	UUID
floor_id	UUID
node_type	VARCHAR
x_coordinate	FLOAT
y_coordinate	FLOAT
9.5 Navigation Edges Table
Field	Type
id	UUID
source_node_id	UUID
destination_node_id	UUID
distance	FLOAT
edge_type	VARCHAR
accessible	BOOLEAN
10. Routing Algorithm
Algorithm: Dijkstra's Shortest Path

Use Dijkstra's algorithm to calculate the shortest walkable route between two selected navigation nodes.

Process:

Convert the floor plan into a navigation graph.
Represent walkable intersections and points of interest as nodes.
Connect accessible paths using weighted edges.
Assign edge weights based on walking distance.
Identify the nearest navigation node for the starting location.
Identify the nearest navigation node for the destination.
Execute Dijkstra's algorithm.
Reconstruct the shortest path.
Convert the path into visual route coordinates.
Generate step-by-step instructions.
Render the highlighted route on the floor plan.
Routing Considerations
Use actual walkable paths rather than straight-line distances.
Avoid walls and restricted rooms.
Support stairs and elevators.
Include floor transitions in the graph.
Optionally prioritize accessible paths.
Recalculate routes if location selections change.
11. API Endpoints
Method	Endpoint	Description
GET	/api/buildings	Get all buildings
GET	/api/buildings/:id	Get building details
GET	/api/buildings/:id/floors	Get building floors
GET	/api/floors/:id	Get floor details
GET	/api/floors/:id/rooms	Get floor rooms
GET	/api/locations/search?q=	Search campus locations
GET	/api/rooms/:id	Get room information
POST	/api/routes	Calculate shortest route
Route API Example

Request:

json
{
  "start": "entrance-001",
  "destination": "room-108",
  "accessibleOnly": false
}


Response:

json
{
  "distance": 85.5,
  "estimatedTime": 2,
  "unit": "meters",
  "path": [
    "node-001",
    "node-002",
    "node-003",
    "node-004"
  ],
  "instructions": [
    "Start at the Main Entrance.",
    "Walk straight through the lobby.",
    "Turn right at the corridor.",
    "Continue to Room G-108."
  ]
}

12. Responsive Design Requirements
Desktop
Full navigation sidebar.
Large interactive map.
Detailed route instructions.
Multi-panel layout.
Tablet
Collapsible sidebar.
Flexible map dimensions.
Compact navigation controls.
Mobile
Full-width map.
Touch-friendly room selection.
Bottom navigation sheet.
Large input fields and buttons.
Responsive floor selector.
Touch gestures for map zooming and panning.
13. Accessibility Requirements
Use semantic HTML.
Provide keyboard-accessible controls.
Support screen readers.
Provide text alternatives for map-based information.
Do not rely exclusively on color to communicate routes.
Use sufficient color contrast.
Support accessible route preferences.
Make interactive rooms keyboard-selectable.
14. Error Handling and Edge Cases

The application should handle:

Invalid starting locations.
Invalid destination selections.
Missing floor plan data.
No available route.
Disconnected navigation nodes.
Inaccessible pathways.
Missing building information.
Network failures.
Unsupported floor transitions.

Display clear and helpful error messages.

Example:

"No route