import { ArrowRight, Building2, Layers, Loader2, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CampusOverviewMap } from '../components/CampusOverviewMap';
import { api } from '../services/api';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { CampusMapData } from '../types/campus';

export function HomePage() {
  const navigate = useNavigate();
  const { allLocations, setDestinationLocation } = useNavigatorStore();
  const [mapData, setMapData] = useState<CampusMapData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    api
      .getCampusMap()
      .then((res) => {
        if (mounted) setMapData(res);
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Unable to load campus map.');
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const popularRoomIds = [
    'room-ba-principal',
    'room-ba-accounts',
    'room-ba-gallery',
    'room-bb-lab1',
    'room-bb-waiting',
  ];
  const popularLocations = allLocations.filter((l) => popularRoomIds.includes(l.id));

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Compact Header & Popular Destinations Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[#18181B]">
            Campus Overview Map
          </h1>
          <p className="text-xs text-[#57534E]">
            Block A &amp; Block B layout with Main Gate and Silver Gate connections.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {popularLocations.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => {
                setDestinationLocation(loc);
                if (loc.floor_id) {
                  navigate(`/floor-plan/${loc.floor_id}?room=${encodeURIComponent(loc.id)}`);
                }
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#E4E2DC] bg-white px-2.5 py-1 text-xs font-medium text-[#18181B] shadow-2xs transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              <MapPin className="h-3 w-3 text-[#0F766E]" />
              {loc.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Campus Map Canvas */}
      <div className="min-h-[380px] flex-1">
        {error ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            {error}
          </div>
        ) : !mapData ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-[#E4E2DC] bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
          </div>
        ) : (
          <CampusOverviewMap data={mapData} />
        )}
      </div>

      {/* Quick Building Cards */}
      {mapData && (
        <section aria-label="Campus Blocks" className="grid gap-3 sm:grid-cols-2">
          {mapData.buildings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between rounded-xl border border-[#E4E2DC] bg-white p-4 shadow-2xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex h-6 items-center rounded-md px-2 text-xs font-bold text-white"
                    style={{ backgroundColor: b.accent_color }}
                  >
                    Block {b.code}
                  </span>
                  <span className="font-mono-code text-[11px] font-medium text-[#57534E]">
                    {b.floorCount ?? 1} Floor{(b.floorCount ?? 1) > 1 ? 's' : ''}
                  </span>
                </div>
                <h2 className="mt-2 text-sm font-bold text-[#18181B]">{b.name}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-[#57534E]">
                  {b.description}
                </p>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-stone-100 pt-2.5">
                <Link
                  to={`/floor-plan/${b.defaultFloorId ?? 'floor-a-0'}`}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#F6F5F1] px-2.5 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-teal-50"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Open Floor Plan
                </Link>
                <Link
                  to={`/buildings/${b.id}`}
                  className="inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#57534E] hover:bg-stone-100 hover:text-[#18181B]"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Info
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
