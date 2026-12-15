import { Compass, Map, Navigation, Search } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { SearchableLocation } from '../types/campus';
import { getRoomMeta } from '../utils/roomStyles';

export function Navbar() {
  const navigate = useNavigate();
  const {
    allLocations,
    setDestinationLocation,
    setMobileSheetOpen,
    mobileSheetOpen,
  } = useNavigatorStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allLocations
      .filter((loc) =>
        `${loc.name} ${loc.room_number ?? ''} ${loc.subtitle} ${loc.room_type ?? ''}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 7);
  }, [allLocations, searchQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handlePickSuggestion = (loc: SearchableLocation) => {
    setDropdownOpen(false);
    setSearchQuery('');
    if (loc.floor_id) {
      navigate(`/floor-plan/${loc.floor_id}?room=${encodeURIComponent(loc.id)}`);
    } else if (loc.building_id) {
      navigate(`/buildings/${loc.building_id}`);
    } else {
      setDestinationLocation(loc);
      navigate('/');
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#F0FDFA] text-[#0F766E] ring-1 ring-[#0F766E]/20'
        : 'text-[#57534E] hover:bg-stone-100 hover:text-[#18181B]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E2DC] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F766E] text-white shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-[#18181B]">
                Campus Navigator
              </span>
              <span className="hidden text-[11px] font-medium text-[#57534E] sm:block">
                Block A &amp; Block B Wayfinding
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              <Map className="h-4 w-4" />
              Campus Map
            </NavLink>
            <NavLink to="/floor-plan/floor-a-0" className={navLinkClass}>
              <Navigation className="h-4 w-4" />
              Floor Plans
            </NavLink>
            <NavLink to="/search" className={navLinkClass}>
              <Search className="h-4 w-4" />
              Directory
            </NavLink>
          </nav>
        </div>

        {/* Global Autocomplete Search */}
        <div ref={searchBoxRef} className="relative flex-1 max-w-md">
          <form onSubmit={handleSubmit} role="search">
            <label htmlFor="global-campus-search" className="sr-only">
              Search rooms, offices, labs, or gates
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
              <input
                id="global-campus-search"
                type="search"
                value={searchQuery}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Search Principal Office, Lab 1, Gallery Hall..."
                className="w-full rounded-lg border border-[#E4E2DC] bg-[#F6F5F1] py-2 pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#78716C] focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15"
              />
            </div>
          </form>

          {dropdownOpen && suggestions.length > 0 && (
            <div className="absolute right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-[#E4E2DC] bg-white shadow-xl">
              <ul className="divide-y divide-stone-100">
                {suggestions.map((loc) => {
                  const meta = getRoomMeta(loc.room_type);
                  return (
                    <li key={loc.id}>
                      <button
                        type="button"
                        onClick={() => handlePickSuggestion(loc)}
                        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-stone-50"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[#18181B]">
                            {loc.room_number ? (
                              <span className="font-mono-code mr-1.5 text-xs text-[#57534E]">
                                {loc.room_number}
                              </span>
                            ) : null}
                            {loc.name}
                          </div>
                          <div className="truncate text-xs text-[#57534E]">{loc.subtitle}</div>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${meta.badgeBg} ${meta.badgeText}`}
                        >
                          {meta.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                }}
                className="w-full border-t border-[#E4E2DC] bg-[#F6F5F1] px-3.5 py-2 text-center text-xs font-semibold text-[#0F766E] hover:bg-teal-50"
              >
                See all results for “{searchQuery}”
              </button>
            </div>
          )}
        </div>

        {/* Mobile Route Drawer Trigger */}
        <button
          type="button"
          onClick={() => setMobileSheetOpen(!mobileSheetOpen)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-semibold text-white shadow-xs lg:hidden"
        >
          <Navigation className="h-3.5 w-3.5" />
          Route
        </button>
      </div>
    </header>
  );
}
