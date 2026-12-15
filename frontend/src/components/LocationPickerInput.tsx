import { MapPin, X } from 'lucide-react';
import { KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { SearchableLocation } from '../types/campus';
import { getRoomMeta } from '../utils/roomStyles';

interface LocationPickerInputProps {
  label: string;
  placeholder: string;
  value: SearchableLocation | null;
  locations: SearchableLocation[];
  indicatorColor: 'green' | 'red' | 'blue';
  onChange: (loc: SearchableLocation | null) => void;
}

export function LocationPickerInput({
  label,
  placeholder,
  value,
  locations,
  indicatorColor,
  onChange,
}: LocationPickerInputProps) {
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(value ? value.name : '');
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  useEffect(() => {
    setQuery(value ? (value.room_number ? `${value.room_number} — ${value.name}` : value.name) : '');
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    // If the input exactly matches the selected value display, show popular defaults on focus
    const valueLabel = value
      ? value.room_number
        ? `${value.room_number} — ${value.name}`
        : value.name
      : '';
    const effectiveQ = q === valueLabel.toLowerCase() ? '' : q;

    if (!effectiveQ) {
      return locations.slice(0, 8);
    }
    return locations
      .filter((loc) =>
        `${loc.name} ${loc.room_number ?? ''} ${loc.subtitle} ${loc.room_type ?? ''}`
          .toLowerCase()
          .includes(effectiveQ)
      )
      .slice(0, 10);
  }, [locations, query, value]);

  const dotClass =
    indicatorColor === 'green'
      ? 'bg-[#16A34A]'
      : indicatorColor === 'red'
      ? 'bg-[#DC2626]'
      : 'bg-[#2563EB]';

  const handleSelect = (loc: SearchableLocation) => {
    onChange(loc);
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = filtered[highlightedIndex];
      if (picked) handleSelect(picked);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={inputId}
        className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#64748B]"
      >
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${dotClass}`} aria-hidden="true" />
        {label}
      </label>

      <div className="relative flex items-center">
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            setHighlightedIndex(0);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHighlightedIndex(0);
            if (e.target.value === '') {
              onChange(null);
            }
          }}
          onKeyDown={handleKeyDown}
          className="w-full rounded-lg border border-[#E4E2DC] bg-white py-2.5 pl-3 pr-9 text-sm text-[#18181B] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15"
        />

        {(query || value) && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => {
              setQuery('');
              onChange(null);
              setOpen(true);
            }}
            className="absolute right-2 rounded p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-40 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-[#E2E8F0] bg-white py-1 shadow-lg"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2.5 text-xs text-[#64748B]">
              No matching campus rooms or landmarks found.
            </li>
          ) : (
            filtered.map((loc, idx) => {
              const meta = getRoomMeta(loc.room_type);
              const active = idx === highlightedIndex;
              return (
                <li
                  key={loc.id}
                  role="option"
                  aria-selected={value?.id === loc.id}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(loc);
                  }}
                  className={`flex cursor-pointer items-start justify-between gap-2 px-3 py-2 text-left transition-colors ${
                    active ? 'bg-teal-50/80' : 'hover:bg-stone-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                      <span className="truncate text-sm font-medium text-[#0F172A]">
                        {loc.room_number ? `${loc.room_number} · ` : ''}
                        {loc.name}
                      </span>
                    </div>
                    <p className="truncate pl-5 text-xs text-[#64748B]">{loc.subtitle}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${meta.badgeBg} ${meta.badgeText}`}
                  >
                    {meta.label}
                  </span>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
