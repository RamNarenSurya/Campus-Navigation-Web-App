import { Accessibility, ArrowRight, Flag, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { FloorDetails, Room } from '../types/campus';
import { getRoomMeta } from '../utils/roomStyles';
import { SvgPanZoomCanvas } from './SvgPanZoomCanvas';

interface InteractiveFloorPlanProps {
  floor: FloorDetails;
  selectedRoomId: string | null;
  onSelectRoom: (room: Room | null) => void;
}

export function InteractiveFloorPlan({
  floor,
  selectedRoomId,
  onSelectRoom,
}: InteractiveFloorPlanProps) {
  const navigate = useNavigate();
  const {
    route,
    activeStepIndex,
    allLocations,
    setStartLocation,
    setDestinationLocation,
  } = useNavigatorStore();

  const selectedRoom = useMemo(
    () => floor.rooms.find((r) => r.id === selectedRoomId) ?? null,
    [floor.rooms, selectedRoomId]
  );

  const floorSegments = useMemo(() => {
    if (!route) return [];
    return route.segments.filter((s) => s.floor_id === floor.id && s.nodes.length >= 1);
  }, [route, floor.id]);

  const nextFloorTransition = useMemo(() => {
    if (!route) return null;
    const idx = route.segments.findIndex((s) => s.floor_id === floor.id);
    if (idx === -1 || idx >= route.segments.length - 1) return null;
    return route.segments[idx + 1];
  }, [route, floor.id]);

  const activeStepNodeIds = useMemo(() => {
    if (!route || activeStepIndex === null) return new Set<string>();
    const step = route.steps[activeStepIndex];
    return new Set(step?.floor_id === floor.id ? step.nodeIds : []);
  }, [route, activeStepIndex, floor.id]);

  const nodeMap = useMemo(
    () => new Map(floor.nodes.map((n) => [n.id, n])),
    [floor.nodes]
  );

  const startNodeOnFloor = useMemo(() => {
    if (!route || route.nodes.length === 0) return null;
    const n = route.nodes[0];
    return n.floor_id === floor.id ? n : null;
  }, [route, floor.id]);

  const endNodeOnFloor = useMemo(() => {
    if (!route || route.nodes.length === 0) return null;
    const n = route.nodes[route.nodes.length - 1];
    return n.floor_id === floor.id ? n : null;
  }, [route, floor.id]);

  const handleSetRoom = (room: Room, role: 'start' | 'dest') => {
    const loc = allLocations.find((l) => l.id === room.id);
    if (!loc) return;
    if (role === 'start') setStartLocation(loc);
    else setDestinationLocation(loc);
  };

  return (
    <div className="relative h-full w-full">
      <SvgPanZoomCanvas
        viewBoxWidth={floor.width}
        viewBoxHeight={floor.height}
        ariaLabel={`${floor.building.name} — ${floor.floor_name} Interactive Floor Plan`}
        overlayTopLeft={
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-lg border border-[#E4E2DC] bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#18181B] shadow-xs backdrop-blur">
              {floor.building.name} — {floor.floor_name}
            </div>
            {nextFloorTransition && (
              <button
                type="button"
                onClick={() =>
                  nextFloorTransition.floor_id
                    ? navigate(`/floor-plan/${nextFloorTransition.floor_id}`)
                    : navigate('/')
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#115E59]"
              >
                Continue to {nextFloorTransition.floor_name}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        }
        overlayBottomLeft={
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E4E2DC] bg-white/95 px-3 py-1.5 text-[11px] font-medium text-[#57534E] shadow-xs backdrop-blur">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#F0FDFA] ring-1 ring-[#0F766E]" />
              Admin / Office
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#FEF3C7] ring-1 ring-[#B45309]" />
              Labs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#F5F5F4] ring-1 ring-[#78716C]" />
              Restroom
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#FEF2F2] ring-1 ring-[#B91C1C]" />
              Stairs
            </span>
          </div>
        }
      >
        <defs>
          <marker
            id="floor-route-arrow"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0369A1" />
          </marker>
        </defs>

        {/* Outer Architectural Shell */}
        <rect
          x="35"
          y="35"
          width={floor.width - 70}
          height={floor.height - 70}
          rx="12"
          fill="#FFFFFF"
          stroke="#27272A"
          strokeWidth="3.5"
        />

        {/* Walkable Corridors */}
        {floor.corridors.map((c, idx) => (
          <rect
            key={`corridor-${idx}`}
            x={c.x}
            y={c.y}
            width={c.width}
            height={c.height}
            rx="6"
            fill="#F6F5F1"
            stroke="#D6D3CD"
            strokeWidth="1.25"
            strokeDasharray="6 4"
          />
        ))}

        {/* Block B Curve Indicator */}
        {floor.id === 'floor-b-0' && (
          <path
            d="M 245 282 Q 260 225 320 225 L 615 225"
            fill="none"
            stroke="#D97706"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.7"
          />
        )}

        {/* Wing Orientation Labels */}
        {floor.id === 'floor-a-0' && (
          <>
            <text x="150" y="54" textAnchor="middle" className="fill-[#57534E] text-[10px] font-bold tracking-wider">
              LEFT SIDE (SILVER GATE ACCESS)
            </text>
            <text x="440" y="54" textAnchor="middle" className="fill-[#57534E] text-[10px] font-bold tracking-wider">
              CENTRAL
            </text>
            <text x="740" y="54" textAnchor="middle" className="fill-[#57534E] text-[10px] font-bold tracking-wider">
              RIGHT SIDE (MAIN ACCESS)
            </text>
          </>
        )}

        {floor.id === 'floor-b-0' && (
          <>
            <text x="150" y="54" textAnchor="middle" className="fill-[#57534E] text-[10px] font-bold tracking-wider">
              SILVER GATE
            </text>
            <text x="455" y="54" textAnchor="middle" className="fill-[#B45309] text-[10px] font-bold tracking-wider">
              CENTRAL CURVE (LEFT CURVE → LABS 1 TO 4)
            </text>
            <text x="755" y="54" textAnchor="middle" className="fill-[#57534E] text-[10px] font-bold tracking-wider">
              RIGHT SIDE
            </text>
          </>
        )}

        {/* Entrance / Access Markers on Floor */}
        {floor.nodes
          .filter((n) => n.node_type === 'entrance')
          .map((n) => (
            <g key={n.id} transform={`translate(${n.x_coordinate}, ${n.y_coordinate})`}>
              <rect x="-56" y="-11" width="112" height="22" rx="6" fill="#18181B" />
              <text y="4" textAnchor="middle" className="fill-white text-[9.5px] font-semibold">
                {n.label.replace(/ \(.*\)/, '')}
              </text>
            </g>
          ))}

        {/* Interactive Rooms */}
        {floor.rooms.map((room) => {
          const meta = getRoomMeta(room.room_type);
          const isSelected = selectedRoomId === room.id;
          const isRouteStart = route?.startLocation.id === room.id;
          const isRouteDest = route?.destinationLocation.id === room.id;

          const strokeColor = isRouteStart
            ? '#15803D'
            : isRouteDest
            ? '#B91C1C'
            : isSelected
            ? '#0F766E'
            : meta.stroke;

          return (
            <g
              key={room.id}
              data-interactive="true"
              tabIndex={0}
              role="button"
              aria-label={`${room.room_number} ${room.room_name} (${meta.label})`}
              onClick={() => onSelectRoom(room)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectRoom(room);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={room.x_coordinate}
                y={room.y_coordinate}
                width={room.width}
                height={room.height}
                rx="6"
                fill={meta.fill}
                stroke={strokeColor}
                strokeWidth={isSelected || isRouteStart || isRouteDest ? 3 : 1.5}
              />

              {/* Room Code Pill */}
              <rect
                x={room.x_coordinate + 6}
                y={room.y_coordinate + 6}
                width={Math.min(room.width - 12, 54)}
                height="18"
                rx="4"
                fill="#FFFFFF"
                fillOpacity="0.95"
                stroke={meta.stroke}
                strokeWidth="0.75"
              />
              <text
                x={room.x_coordinate + 11}
                y={room.y_coordinate + 18}
                className="font-mono-code fill-[#18181B] text-[9.5px] font-semibold"
              >
                {room.room_number}
              </text>

              {/* Room Name */}
              <foreignObject
                x={room.x_coordinate + 6}
                y={room.y_coordinate + 27}
                width={room.width - 12}
                height={room.height - 32}
                className="pointer-events-none"
              >
                <div className="flex h-full flex-col justify-between">
                  <div className="text-[11px] font-bold leading-tight text-[#18181B]">
                    {room.room_name}
                  </div>
                  {room.height > 80 && (
                    <div className="text-[9.5px] font-medium text-[#57534E]">
                      {meta.label}
                    </div>
                  )}
                </div>
              </foreignObject>
            </g>
          );
        })}

        {/* Calculated Route Path on This Floor */}
        {floorSegments.map((seg, idx) => {
          if (seg.nodes.length < 2) return null;
          const pts = seg.nodes
            .map((n) => `${n.x_coordinate},${n.y_coordinate}`)
            .join(' ');
          return (
            <g key={`fl-seg-${idx}`}>
              <polyline
                points={pts}
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={pts}
                fill="none"
                stroke="#0369A1"
                strokeWidth="4.5"
                strokeDasharray="8 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                markerMid="url(#floor-route-arrow)"
                markerEnd="url(#floor-route-arrow)"
                className="animate-route-dash"
              />
            </g>
          );
        })}

        {/* Active Step Highlight */}
        {activeStepNodeIds.size > 0 &&
          Array.from(activeStepNodeIds).map((nid) => {
            const n = nodeMap.get(nid);
            if (!n) return null;
            return (
              <circle
                key={`step-hl-${nid}`}
                cx={n.x_coordinate}
                cy={n.y_coordinate}
                r="12"
                fill="#0369A1"
                fillOpacity="0.22"
                stroke="#0369A1"
                strokeWidth="2.5"
              />
            );
          })}

        {startNodeOnFloor && (
          <g transform={`translate(${startNodeOnFloor.x_coordinate}, ${startNodeOnFloor.y_coordinate})`}>
            <circle r="10" fill="#15803D" stroke="#FFFFFF" strokeWidth="3" />
            <text y="-15" textAnchor="middle" className="fill-[#15803D] text-[11px] font-bold">
              START
            </text>
          </g>
        )}
        {endNodeOnFloor && (
          <g transform={`translate(${endNodeOnFloor.x_coordinate}, ${endNodeOnFloor.y_coordinate})`}>
            <circle r="10" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="3" />
            <text y="-15" textAnchor="middle" className="fill-[#B91C1C] text-[11px] font-bold">
              DEST
            </text>
          </g>
        )}
      </SvgPanZoomCanvas>

      {/* Selected Room Inspector Card */}
      {selectedRoom && (
        <div className="absolute bottom-3 right-3 z-30 w-80 max-w-[calc(100%-1.5rem)] rounded-xl border border-[#E4E2DC] bg-white p-4 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-code rounded bg-stone-100 px-2 py-0.5 text-xs font-semibold text-[#18181B]">
                  {selectedRoom.room_number}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    getRoomMeta(selectedRoom.room_type).badgeBg
                  } ${getRoomMeta(selectedRoom.room_type).badgeText}`}
                >
                  {getRoomMeta(selectedRoom.room_type).label}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-bold text-[#18181B]">
                {selectedRoom.room_name}
              </h3>
              <p className="mt-0.5 text-xs text-[#57534E]">
                {floor.building.name} · {floor.floor_name}
              </p>
              {selectedRoom.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                  {selectedRoom.description}
                </p>
              )}
              <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#57534E]">
                <Accessibility className="h-3.5 w-3.5 text-[#0F766E]" />
                {selectedRoom.accessible ? 'Ground / Step-free' : 'Stairs access'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectRoom(null)}
              aria-label="Close room details"
              className="rounded-lg px-2 py-1 text-xs text-[#57534E] hover:bg-stone-100"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => handleSetRoom(selectedRoom, 'start')}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-green-200 bg-green-50 py-2 text-xs font-semibold text-[#15803D] hover:bg-green-100"
            >
              <MapPin className="h-3.5 w-3.5" />
              Set Start
            </button>
            <button
              type="button"
              onClick={() => handleSetRoom(selectedRoom, 'dest')}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#0F766E] py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
            >
              <Flag className="h-3.5 w-3.5" />
              Navigate Here
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
