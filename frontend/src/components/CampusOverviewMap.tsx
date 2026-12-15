import { ArrowRight, Building2, Compass, Layers, Navigation } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { Building, CampusMapData } from '../types/campus';
import { SvgPanZoomCanvas } from './SvgPanZoomCanvas';

interface CampusOverviewMapProps {
  data: CampusMapData;
}

export function CampusOverviewMap({ data }: CampusOverviewMapProps) {
  const navigate = useNavigate();
  const {
    route,
    activeStepIndex,
    allLocations,
    setStartLocation,
    setDestinationLocation,
  } = useNavigatorStore();

  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);

  const nodeMap = useMemo(
    () => new Map(data.nodes.map((n) => [n.id, n])),
    [data.nodes]
  );

  const outdoorSegments = useMemo(() => {
    if (!route) return [];
    return route.segments.filter((seg) => seg.floor_id === null && seg.nodes.length >= 2);
  }, [route]);

  const activeStepNodeIds = useMemo(() => {
    if (!route || activeStepIndex === null) return new Set<string>();
    const step = route.steps[activeStepIndex];
    return new Set(step?.floor_id === null ? step.nodeIds : []);
  }, [route, activeStepIndex]);

  const startOutdoorNode = useMemo(() => {
    if (!route || route.nodes.length === 0) return null;
    const first = route.nodes[0];
    return first.floor_id === null ? first : null;
  }, [route]);

  const endOutdoorNode = useMemo(() => {
    if (!route || route.nodes.length === 0) return null;
    const last = route.nodes[route.nodes.length - 1];
    return last.floor_id === null ? last : null;
  }, [route]);

  const handleSetBuildingAs = (bldg: Building, role: 'start' | 'dest') => {
    const loc = allLocations.find((l) => l.id === bldg.id && l.kind === 'building');
    if (!loc) return;
    if (role === 'start') setStartLocation(loc);
    else setDestinationLocation(loc);
  };

  return (
    <div className="relative h-full w-full">
      <SvgPanZoomCanvas
        viewBoxWidth={data.width}
        viewBoxHeight={data.height}
        ariaLabel="College Campus Overview Map — Block A and Block B"
        overlayTopLeft={
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#E4E2DC] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#18181B] shadow-xs backdrop-blur">
            <Compass className="h-4 w-4 text-[#0F766E]" />
            <span>Select Block A or Block B to open floor plans</span>
          </div>
        }
        overlayBottomLeft={
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E4E2DC] bg-white/95 px-3 py-1.5 text-[11px] font-medium text-[#57534E] shadow-xs backdrop-blur">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#15803D]" /> Start
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B91C1C]" /> Destination
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-4 rounded bg-[#0369A1]" /> Route
            </span>
          </div>
        }
      >
        <defs>
          <marker
            id="campus-route-arrow"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0369A1" />
          </marker>
          <pattern id="campus-arch-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#E4E2DC"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>

        {/* Architectural Paper Ground */}
        <rect width={data.width} height={data.height} fill="#F2F0E8" />
        <rect width={data.width} height={data.height} fill="url(#campus-arch-grid)" />

        {/* Campus Perimeter Road */}
        <path
          d="M 40 580 L 960 580"
          fill="none"
          stroke="#D6D3CD"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 40 580 L 960 580"
          fill="none"
          stroke="#A8A29E"
          strokeWidth="1.5"
          strokeDasharray="10 8"
        />

        {/* Courtyard Green Space */}
        <rect
          x="235"
          y="275"
          width="340"
          height="55"
          rx="12"
          fill="#E5EDE6"
          stroke="#CBDAC9"
          strokeWidth="1.5"
        />
        <text
          x="405"
          y="307"
          textAnchor="middle"
          className="fill-[#3F624D] text-[11px] font-semibold tracking-wide"
        >
          CENTRAL COURTYARD &amp; CONNECTION
        </text>

        {/* Overhead Stairs Connection Indicator: Block B -> Block A First Floor */}
        <g>
          <line
            x1="465"
            y1="345"
            x2="465"
            y2="262"
            stroke="#B45309"
            strokeWidth="3"
            strokeDasharray="4 3"
          />
          <rect
            x="385"
            y="288"
            width="160"
            height="22"
            rx="6"
            fill="#FFFBEB"
            stroke="#D97706"
            strokeWidth="1"
          />
          <text
            x="465"
            y="303"
            textAnchor="middle"
            className="fill-[#92400E] text-[10px] font-semibold"
          >
            Stairs → Block A 1st Floor
          </text>
        </g>

        {/* Outdoor Walkways from Graph Edges */}
        {data.edges.map((e) => {
          const from = nodeMap.get(e.source_node_id);
          const to = nodeMap.get(e.destination_node_id);
          if (!from || !to) return null;
          return (
            <line
              key={e.id}
              x1={from.x_coordinate}
              y1={from.y_coordinate}
              x2={to.x_coordinate}
              y2={to.y_coordinate}
              stroke="#FFFFFF"
              strokeWidth="12"
              strokeLinecap="round"
            />
          );
        })}
        {data.edges.map((e) => {
          const from = nodeMap.get(e.source_node_id);
          const to = nodeMap.get(e.destination_node_id);
          if (!from || !to) return null;
          return (
            <line
              key={`${e.id}-inner`}
              x1={from.x_coordinate}
              y1={from.y_coordinate}
              x2={to.x_coordinate}
              y2={to.y_coordinate}
              stroke="#D6D3CD"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Silver Gate & Main Gate Markers */}
        <g
          data-interactive="true"
          onClick={() => {
            const loc = allLocations.find((l) => l.id === 'node-silver-gate');
            if (loc) setStartLocation(loc);
          }}
          className="cursor-pointer"
        >
          <rect x="145" y="550" width="140" height="32" rx="8" fill="#18181B" />
          <text x="215" y="570" textAnchor="middle" className="fill-white text-[11px] font-semibold">
            Silver Gate
          </text>
        </g>
        <g
          data-interactive="true"
          onClick={() => {
            const loc = allLocations.find((l) => l.id === 'node-main-gate');
            if (loc) setStartLocation(loc);
          }}
          className="cursor-pointer"
        >
          <rect x="650" y="550" width="160" height="32" rx="8" fill="#0F766E" />
          <text x="730" y="570" textAnchor="middle" className="fill-white text-[11px] font-semibold">
            Main Gate (Access)
          </text>
        </g>

        {/* Campus Buildings (Block A & Block B) */}
        {data.buildings.map((bldg) => {
          const isSelected = selectedBuilding?.id === bldg.id;
          const isOnRoute = route?.segments.some((s) => s.building_id === bldg.id);
          return (
            <g
              key={bldg.id}
              data-interactive="true"
              tabIndex={0}
              role="button"
              aria-label={`Select ${bldg.name}`}
              onClick={() => setSelectedBuilding(bldg)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedBuilding(bldg);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={bldg.map_x + 4}
                y={bldg.map_y + 6}
                width={bldg.map_width}
                height={bldg.map_height}
                rx="10"
                fill="#18181B"
                opacity="0.08"
              />
              <rect
                x={bldg.map_x}
                y={bldg.map_y}
                width={bldg.map_width}
                height={bldg.map_height}
                rx="10"
                fill="#FFFFFF"
                stroke={isSelected || isOnRoute ? bldg.accent_color : '#A8A29E'}
                strokeWidth={isSelected || isOnRoute ? 3 : 1.75}
              />
              <rect
                x={bldg.map_x}
                y={bldg.map_y}
                width={bldg.map_width}
                height="28"
                rx="9"
                fill={bldg.accent_color}
              />
              <rect
                x={bldg.map_x}
                y={bldg.map_y + 18}
                width={bldg.map_width}
                height="10"
                fill={bldg.accent_color}
              />
              <text
                x={bldg.map_x + 14}
                y={bldg.map_y + 18}
                className="fill-white text-[11px] font-bold tracking-wide"
              >
                BLOCK {bldg.code} · {bldg.floorCount ?? 1} FLOOR{(bldg.floorCount ?? 1) > 1 ? 'S' : ''}
              </text>

              <text
                x={bldg.map_x + bldg.map_width / 2}
                y={bldg.map_y + bldg.map_height / 2 + 4}
                textAnchor="middle"
                className="fill-[#18181B] text-[15px] font-bold"
              >
                {bldg.name}
              </text>

              {bldg.id === 'bldg-a' ? (
                <text
                  x={bldg.map_x + bldg.map_width / 2}
                  y={bldg.map_y + bldg.map_height / 2 + 26}
                  textAnchor="middle"
                  className="fill-[#57534E] text-[11px]"
                >
                  Left: Placement, Exam, AO · Center: Gallery, Water · Right: Principal, Accounts, VC
                </text>
              ) : (
                <text
                  x={bldg.map_x + bldg.map_width / 2}
                  y={bldg.map_y + bldg.map_height / 2 + 26}
                  textAnchor="middle"
                  className="fill-[#57534E] text-[11px]"
                >
                  Stationary · Curve Labs 1–4 · Waiting Hall · Stairs · Boys&apos; Restroom
                </text>
              )}
            </g>
          );
        })}

        {/* Outdoor Route Overlay */}
        {outdoorSegments.map((seg, segIdx) => {
          const points = seg.nodes
            .map((n) => `${n.x_coordinate},${n.y_coordinate}`)
            .join(' ');
          return (
            <g key={`outdoor-seg-${segIdx}`}>
              <polyline
                points={points}
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={points}
                fill="none"
                stroke="#0369A1"
                strokeWidth="4.5"
                strokeDasharray="8 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                markerMid="url(#campus-route-arrow)"
                markerEnd="url(#campus-route-arrow)"
                className="animate-route-dash"
              />
            </g>
          );
        })}

        {activeStepNodeIds.size > 0 &&
          Array.from(activeStepNodeIds).map((nid) => {
            const n = nodeMap.get(nid);
            if (!n) return null;
            return (
              <circle
                key={`active-out-${nid}`}
                cx={n.x_coordinate}
                cy={n.y_coordinate}
                r="11"
                fill="#0369A1"
                fillOpacity="0.22"
                stroke="#0369A1"
                strokeWidth="2.5"
              />
            );
          })}

        {startOutdoorNode && (
          <g transform={`translate(${startOutdoorNode.x_coordinate}, ${startOutdoorNode.y_coordinate})`}>
            <circle r="11" fill="#15803D" stroke="#FFFFFF" strokeWidth="3" />
            <text y="-16" textAnchor="middle" className="fill-[#15803D] text-[11px] font-bold">
              START
            </text>
          </g>
        )}
        {endOutdoorNode && (
          <g transform={`translate(${endOutdoorNode.x_coordinate}, ${endOutdoorNode.y_coordinate})`}>
            <circle r="11" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="3" />
            <text y="-16" textAnchor="middle" className="fill-[#B91C1C] text-[11px] font-bold">
              DEST
            </text>
          </g>
        )}
      </SvgPanZoomCanvas>

      {/* Building Quick Action Popover */}
      {selectedBuilding && (
        <div className="absolute bottom-3 right-3 z-30 w-80 max-w-[calc(100%-1.5rem)] rounded-xl border border-[#E4E2DC] bg-white p-4 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white"
                  style={{ backgroundColor: selectedBuilding.accent_color }}
                >
                  {selectedBuilding.code}
                </span>
                <h3 className="text-sm font-bold text-[#18181B]">
                  {selectedBuilding.name}
                </h3>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                {selectedBuilding.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedBuilding(null)}
              className="rounded-lg px-2 py-1 text-xs text-[#57534E] hover:bg-stone-100"
            >
              ✕
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/floor-plan/${selectedBuilding.defaultFloorId ?? 'floor-a-0'}`
                )
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
            >
              <Layers className="h-3.5 w-3.5" />
              Floor Plan
            </button>
            <button
              type="button"
              onClick={() => navigate(`/buildings/${selectedBuilding.id}`)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-3 py-2 text-xs font-semibold text-[#18181B] hover:bg-stone-50"
            >
              <Building2 className="h-3.5 w-3.5" />
              Details
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => handleSetBuildingAs(selectedBuilding, 'start')}
              className="flex-1 rounded-lg border border-green-200 bg-green-50 py-1.5 text-[11px] font-semibold text-[#15803D] hover:bg-green-100"
            >
              Set as Start
            </button>
            <button
              type="button"
              onClick={() => handleSetBuildingAs(selectedBuilding, 'dest')}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 py-1.5 text-[11px] font-semibold text-[#B91C1C] hover:bg-red-100"
            >
              <Navigation className="h-3 w-3" />
              Navigate Here
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
