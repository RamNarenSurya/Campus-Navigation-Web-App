import { Accessibility, Layers, Loader2, MapPin, Navigation, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { SearchableLocation } from '../types/campus';
import { getRoomMeta } from '../utils/roomStyles';

const CATEGORIES = [
  { key: 'all', label: 'All Facilities' },
  { key: 'classroom', label: 'Classrooms' },
  { key: 'lab', label: 'Laboratories' },
  { key: 'faculty', label: 'Faculty Rooms' },
  { key: 'department', label: 'Departments' },
  { key: 'library', label: 'Libraries' },
  { key: 'cafeteria', label: 'Cafeterias' },
  { key: 'auditorium', label: 'Auditoriums' },
  { key: 'restroom', label: 'Restrooms' },
  { key: 'admin', label: 'Admin Offices' },
  { key: 'parking', label: 'Parking Areas' },
  { key: 'emergency_exit', label: 'Stairs & Exits' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setStartLocation, setDestinationLocation } = useNavigatorStore();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? 'all');
  const [results, setResults] = useState<SearchableLocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .searchLocations(query, category)
      .then((res) => {
        if (mounted) {
          setResults(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [query, category]);

  const handleNavigateHere = (loc: SearchableLocation) => {
    setDestinationLocation(loc);
    if (loc.floor_id) {
      navigate(`/floor-plan/${loc.floor_id}?room=${encodeURIComponent(loc.id)}`);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <div className="rounded-xl border border-[#E4E2DC] bg-white p-5 shadow-2xs">
        <h1 className="text-lg font-bold text-[#18181B]">
          Search Campus Directory
        </h1>
        <p className="mt-0.5 text-xs text-[#57534E]">
          Find Principal Office, Accounts, Labs 1–4, Waiting Hall, restrooms, and gates.
        </p>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              setSearchParams(val ? { q: val } : {});
            }}
            placeholder="Search by room name (Principal, Lab 1, Gallery Hall) or code (A-R1, B-L1)..."
            className="w-full rounded-lg border border-[#E4E2DC] bg-[#F6F5F1] py-2.5 pl-10 pr-4 text-sm text-[#18181B] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#0F766E] text-white'
                    : 'border border-[#E4E2DC] bg-[#F6F5F1] text-[#57534E] hover:bg-stone-100 hover:text-[#18181B]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white">
          <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No locations matched “{query}”
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Try clearing the category filter or searching for a room number like G-108 or A-201.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((loc) => {
            const meta = getRoomMeta(loc.room_type);
            return (
              <div
                key={loc.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-2xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      {meta.label}
                    </span>
                    {loc.accessible && (
                      <span
                        title="Wheelchair Accessible"
                        className="inline-flex items-center gap-1 text-[11px] text-[#64748B]"
                      >
                        <Accessibility className="h-3.5 w-3.5 text-[#2563EB]" />
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-sm font-bold text-[#0F172A]">
                    {loc.room_number ? `${loc.room_number} · ` : ''}
                    {loc.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">{loc.subtitle}</p>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                  {loc.floor_id && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/floor-plan/${loc.floor_id}?room=${encodeURIComponent(loc.id)}`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-100"
                    >
                      <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                      Floor Plan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStartLocation(loc)}
                    className="inline-flex items-center gap-1 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1.5 text-xs font-semibold text-[#16A34A] hover:bg-green-100"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Start
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigateHere(loc)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#0F766E] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Navigate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
