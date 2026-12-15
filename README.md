# Campus Navigator

**Campus Navigator** is a responsive indoor and outdoor college campus wayfinding web application. It helps students, faculty, staff, and visitors explore campus blocks, view interactive building floor plans, search for rooms or facilities, and get clear step-by-step walking directions between any two locations.

---

## What This Web Application Does

1. **Interactive Campus Overview Map**
   - Displays campus blocks (**Block A** and **Block B**), outdoor walkways, **Main Gate**, **Silver Gate**, and connecting corridors.
   - Supports mouse-wheel zooming, drag-to-pan, reset view, and clicking any block or gate to inspect details or start navigation.

2. **Interactive Multi-Floor Plans**
   - Renders crisp SVG floor plans with color-coded rooms, room codes (`A-R1`, `B-L1`, etc.), walkable corridors, and entrances.
   - Users can click or keyboard-navigate any room to view details and set it directly as **Start** or **Destination**.
   - Includes a floor switcher (`Ground Floor`, `First Floor`), building dropdown, and live room filter sidebar.

3. **Shortest-Path Routing (Dijkstra's Algorithm)**
   - Calculates the shortest walkable route across corridors, curved wings, outdoor walkways, building connectors, and staircases.
   - Supports routing:
     - Within the same floor (including nested rooms such as **Vice Chairman Office** inside **Accounts Section**)
     - Across blocks via outdoor walkways or the **Block B Right Side → Block A Principal Office** connector
     - Across floors via **Block B Stairs → Block A First Floor**
   - Includes a **Ground / Step-Free Only** preference toggle to avoid staircases.

4. **Turn-by-Turn Step-by-Step Directions**
   - Shows total distance (meters), estimated walking time (minutes), route stage pills, and sequential navigation instructions.
   - Clicking any step (or using **Prev / Next**) highlights that path segment on the map and switches to the corresponding floor automatically.

5. **Search & Campus Directory**
   - Global autocomplete search bar in the top navigation bar plus a dedicated `/search` directory page with facility category filters (Admin Offices, Labs, Restrooms, Stairs, Gates, etc.).

---

## Current Mapped Campus Layout

The backend dataset in `backend/src/data/campusData.ts` currently models your **Block A & Block B** campus layout:

| Block / Area | Wing / Floor | Mapped Locations |
| --- | --- | --- |
| **Gates & Walkways** | Outdoor | Main Gate (Main Access), Silver Gate, Block A–B Right Side Walkway |
| **Block A** | Ground Floor — Right Side | Principal Office (`A-R1`), Accounts Section (`A-R2`), Vice Chairman Office (`A-R3`, inside Accounts Section) |
| **Block A** | Ground Floor — Left Side | Placement Office (`A-L1`), Examination Section (`A-L2`), AO Office (`A-L3`) |
| **Block A** | Ground Floor — Central & Restrooms | Gallery Hall (`A-C1`), Water Plant (`A-C2`), Girls' Restroom (`A-WC1`), Boys' Restroom (`A-WC2`, curve section) |
| **Block A** | First Floor | Academic Hall (`A-101`), Seminar Wing (`A-102`) — reached via Block B Stairs |
| **Block B** | Ground Floor — Silver Gate & Central Curve | Stationary Shop (`B-S1`), Lab 1–Lab 4 (`B-L1`–`B-L4`, left curve), Waiting Hall (`B-C1`), Stairs to Block A First Floor (`B-ST`), Boys' Restroom (`B-WC1`, connects to Principal Office) |

> **Updating Campus Data:** You can edit buildings, floors, rooms, nodes, and edges directly in `backend/src/data/campusData.ts` when final measurements or additional rooms are ready.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Zustand, Lucide React
- **Backend**: Node.js, Express, TypeScript (`tsx`)
- **Routing Engine**: Custom graph builder + Dijkstra's shortest-path algorithm with 2D turn-angle detection
- **Database**: PostgreSQL schema provided in `backend/db/schema.sql`, paired with an out-of-the-box seeded in-memory repository so no database setup is required to run locally

---

## Project Structure

```text
COLLEGE/
├── package.json                     # Root workspace scripts (dev, build, test)
├── spec.md                          # Product & technical specification
├── README.md                        # Project documentation
├── backend/
│   ├── db/schema.sql                # PostgreSQL schema (buildings, floors, rooms, nodes, edges)
│   ├── src/
│   │   ├── app.ts                   # Express REST API routes
│   │   ├── server.ts                # HTTP server entry point (default port 4000)
│   │   ├── types.ts                 # Shared TypeScript domain interfaces
│   │   ├── data/campusData.ts       # Seeded Block A & Block B campus map and floor graph
│   │   ├── db/repository.ts         # Data repository and location search/resolution
│   │   └── routing/dijkstra.ts      # Dijkstra pathfinding & turn-by-turn instruction generator
│   └── tests/routing.test.ts        # Unit tests for routing and search
└── frontend/
    ├── index.html                   # HTML shell & typography (Plus Jakarta Sans, JetBrains Mono)
    └── src/
        ├── App.tsx                  # Responsive shell (desktop panels + mobile bottom sheet)
        ├── index.css                # Architectural wayfinding color variables & animations
        ├── services/api.ts          # Typed REST API client
        ├── store/useNavigatorStore.ts # Zustand state for route planning & active steps
        ├── types/campus.ts          # Frontend TypeScript types
        ├── utils/roomStyles.ts      # Room category colors and badge metadata
        ├── components/
        │   ├── Navbar.tsx
        │   ├── LocationPickerInput.tsx
        │   ├── NavigationSidebar.tsx
        │   ├── RoutePanel.tsx
        │   ├── SvgPanZoomCanvas.tsx
        │   ├── CampusOverviewMap.tsx
        │   └── InteractiveFloorPlan.tsx
        └── pages/
            ├── HomePage.tsx
            ├── BuildingDetailsPage.tsx
            ├── FloorPlanPage.tsx
            └── SearchPage.tsx
```

---

## Getting Started

### Prerequisites

- **Node.js** v18+ (tested on Node v24)
- **npm**

### Installation

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### Run in Development Mode

```bash
npm run dev
```

This starts both services concurrently:
- **Frontend**: `http://localhost:5173` (proxies `/api` requests to the backend)
- **Backend API**: `http://localhost:4000`

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run backend API (`:4000`) and Vite frontend (`:5173`) concurrently |
| `npm run dev:backend` | Run only the Express API server with hot reload |
| `npm run dev:frontend` | Run only the Vite React frontend |
| `npm test` | Run backend routing and search unit tests (`tsx --test`) |
| `npm run build` | Compile backend TypeScript and build production frontend bundle |
| `npm start` | Start the compiled backend (`backend/dist/server.js`) |

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/buildings` | List all campus blocks with floor counts |
| `GET` | `/api/buildings/:id` | Get block details, floors, and facility types |
| `GET` | `/api/buildings/:id/floors` | List floors belonging to a block |
| `GET` | `/api/floors/:id` | Get floor plan geometry, rooms, and navigation nodes |
| `GET` | `/api/floors/:id/rooms` | List rooms on a specific floor |
| `GET` | `/api/rooms/:id` | Get single room details with floor and block info |
| `GET` | `/api/campus-map` | Get outdoor campus blocks, nodes, and walkways |
| `GET` | `/api/locations/search?q=&category=` | Search rooms, blocks, and gates with optional category filter |
| `POST` | `/api/routes` | Calculate shortest route between `start` and `destination` |

### Example Route Request (`POST /api/routes`)

```json
{
  "start": "ba-main-entrance",
  "destination": "room-ba-vc",
  "accessibleOnly": false
}
```

Returns total `distance`, `estimatedTime`, ordered node `path`, per-floor `segments`, and step-by-step `instructions` / `steps`.
