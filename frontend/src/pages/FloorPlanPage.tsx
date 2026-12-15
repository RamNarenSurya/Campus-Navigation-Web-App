import { ArrowLeft, Building2, Loader2, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { InteractiveFloorPlan } from '../components/InteractiveFloorPlan';
import { api } from '../services/api';
import { Building, Floor, FloorDetails, Room } from '../types/campus';
import { getRoomMeta } from '../utils/roomStyles';

export function FloorPlanPage() {
  const { floorId } = useParams<{ floorId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [buildings, setBuildings] = useState<Building[]>([]);
  const [buildingFloors, setBuildingFloors] = useState<Floor[]>([]);
  const [floor, setFloor] = useState<FloorDetails | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(
    searchParams.get('room')
  );
  const [roomFilter, setRoomFilter] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getBuildings().then(setBuildings).catch(() => {});
  }, []);

  useEffect(() => {
    const roomParam = searchParams.get('room');
    if (roomParam) setSelectedRoomId(roomParam);
  }, [searchParams]);

  useEffect(() => {
    if (!floorId) return;
    let mounted = true;
    setError(null);
    api
      .getFloorDetails(floorId)
      .then((res) => {
        if (!mounted) return;
        setFloor(res);
        return api.getBuildingFloors(res.building_id).then((fls) => {
          if (mounted) setBuildingFloors(fls);
        });
      })
      .catch((err) => {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : 'Missing floor plan data.'
          );
        }
      });
    return () => {
      mounted = false;
    };
  }, [floorId]);

  const filteredRooms = useMemo(() => {
    if (!floor) return [];
    const q = roomFilter.trim().toLowerCase();
    if (!q) return floor.rooms;
    return floor.rooms.filter((r) =>
      `${r.room_number} ${r.room_name} ${r.room_type}`.toLowerCase().includes(q)
    );
  }, [floor, roomFilter]);

  const handleSwitchBuilding = async (newBuildingId: string) => {
    try {
      const fls = await api.getBuildingFloors(newBuildingId);
      if (fls[0]) {
        setSelectedRoomId(null);
        navigate(`/floor-plan/${fls[0].id}`);
      }
    } catch {
      // Ignore error
    }
  };

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p className="font-semibold">{error}</p>
        <Link
          to="/"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Campus Map
        </Link>
      </div>
    );
  }

  if (!floor) {
    return (
      <div className="flex h-full min-h-[400px] items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Top Toolbar: Building Switcher & Floor Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E2DC] bg-white px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E2DC] px-2.5 py-1.5 text-xs font-semibold text-[#57534E] hover:bg-stone-50 hover:text-[#18181B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Campus
          </Link>

          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#0F766E]" />
            <label htmlFor="building-select" className="sr-only">
              Select Building
            </label>
            <select
              id="building-select"
              value={floor.building_id}
              onChange={(e) => handleSwitchBuilding(e.target.value)}
              className="rounded-lg border border-[#E4E2DC] bg-[#F6F5F1] px-2.5 py-1.5 text-xs font-semibold text-[#18181B] focus:border-[#0F766E] focus:outline-none"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Floor Switcher Pills */}
        <div role="tablist" aria-label="Floor selector" className="flex flex-wrap gap-1.5">
          {buildingFloors.map((f) => {
            const active = f.id === floor.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedRoomId(null);
                  navigate(`/floor-plan/${f.id}`);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'border border-[#E4E2DC] bg-[#F6F5F1] text-[#57534E] hover:bg-stone-100 hover:text-[#18181B]'
                }`}
              >
                {f.floor_name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Interactive Floor Plan + Searchable Room Directory */}
      <div className="grid min-h-[460px] flex-1 gap-3 xl:grid-cols-[1fr_260px]">
        <div className="min-h-[420px]">
          <InteractiveFloorPlan
            floor={floor}
            selectedRoomId={selectedRoomId}
            onSelectRoom={(r: Room | null) => setSelectedRoomId(r?.id ?? null)}
          />
        </div>

        {/* Searchable Floor Room List */}
        <aside className="flex flex-col rounded-xl border border-[#E4E2DC] bg-white p-3">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#57534E]">
            Rooms on {floor.floor_name} ({floor.rooms.length})
          </h2>

          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
            <input
              type="search"
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              placeholder="Filter room number or name..."
              className="w-full rounded-lg border border-[#E4E2DC] bg-[#F6F5F1] py-1.5 pl-8 pr-2.5 text-xs text-[#18181B] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
          </div>

          <ul className="mt-2.5 flex flex-1 flex-col gap-1.5 overflow-y-auto pr-0.5 max-h-[420px]">
            {filteredRooms.map((room) => {
              const meta = getRoomMeta(room.room_type);
              const selected = room.id === selectedRoomId;
              return (
                <li key={room.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedRoomId(room.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      selected
                        ? 'border-[#0F766E] bg-teal-50/70'
                        : 'border-stone-100 bg-[#F6F5F1] hover:border-stone-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#18181B]">
                        <span className="font-mono-code mr-1 text-[11px] text-[#57534E]">
                          {room.room_number}
                        </span>
                        {room.room_name}
                      </div>
                      <div className="text-[10px] text-[#57534E]">{meta.label}</div>
                    </div>
                  </button>
                </li>
              );
            })}
            {filteredRooms.length === 0 && (
              <li className="py-4 text-center text-xs text-[#64748B]">
                No matching rooms on this floor.
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
