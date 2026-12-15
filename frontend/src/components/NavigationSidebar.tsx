import {
  Accessibility,
  AlertCircle,
  ArrowUpDown,
  Loader2,
  Navigation,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { LocationPickerInput } from './LocationPickerInput';

export function NavigationSidebarContent() {
  const navigate = useNavigate();
  const {
    allLocations,
    startLocation,
    destinationLocation,
    accessibleOnly,
    isCalculating,
    routeError,
    route,
    setStartLocation,
    setDestinationLocation,
    swapLocations,
    setAccessibleOnly,
    findRoute,
    clearRoute,
    setMobileSheetOpen,
  } = useNavigatorStore();

  const quickPresets = useMemo(() => {
    const mainAccess = allLocations.find((l) => l.id === 'ba-main-entrance');
    const silverGate = allLocations.find((l) => l.id === 'node-silver-gate');
    const vcOffice = allLocations.find((l) => l.id === 'room-ba-vc');
    const aoOffice = allLocations.find((l) => l.id === 'room-ba-ao');
    const stationary = allLocations.find((l) => l.id === 'room-bb-stationary');
    const principal = allLocations.find((l) => l.id === 'room-ba-principal');
    const waiting = allLocations.find((l) => l.id === 'room-bb-waiting');
    const firstFloor = allLocations.find((l) => l.id === 'room-ba1-hall');
    return {
      mainAccess,
      silverGate,
      vcOffice,
      aoOffice,
      stationary,
      principal,
      waiting,
      firstFloor,
    };
  }, [allLocations]);

  const handleFindRoute = async () => {
    const result = await findRoute();
    if (result) {
      const firstFloorSeg = result.segments[0];
      if (firstFloorSeg?.floor_id) {
        navigate(`/floor-plan/${firstFloorSeg.floor_id}`);
      } else {
        navigate('/');
      }
      setMobileSheetOpen(false);
    }
  };

  const applySampleRoute = (
    fromId: string | undefined,
    toId: string | undefined
  ) => {
    const fromLoc = allLocations.find((l) => l.id === fromId);
    const toLoc = allLocations.find((l) => l.id === toId);
    if (fromLoc && toLoc) {
      setStartLocation(fromLoc);
      setDestinationLocation(toLoc);
      if (fromLoc.floor_id) {
        navigate(`/floor-plan/${fromLoc.floor_id}`);
      } else {
        navigate('/');
      }
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-bold text-[#18181B]">Plan Campus Route</h2>
        <p className="mt-0.5 text-xs text-[#57534E]">
          Navigate across Block A, Block B, and campus gates.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[#E4E2DC] bg-[#F6F5F1] p-3">
        <LocationPickerInput
          label="Starting Point"
          placeholder="e.g., Main Access, Silver Gate, Lab 1"
          value={startLocation}
          locations={allLocations}
          indicatorColor="green"
          onChange={setStartLocation}
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {quickPresets.mainAccess && (
              <button
                type="button"
                onClick={() => setStartLocation(quickPresets.mainAccess!)}
                className="rounded-md border border-[#E4E2DC] bg-white px-2 py-1 text-[11px] font-medium text-[#57534E] hover:border-[#0F766E] hover:text-[#0F766E]"
              >
                Main Access
              </button>
            )}
            {quickPresets.silverGate && (
              <button
                type="button"
                onClick={() => setStartLocation(quickPresets.silverGate!)}
                className="rounded-md border border-[#E4E2DC] bg-white px-2 py-1 text-[11px] font-medium text-[#57534E] hover:border-[#0F766E] hover:text-[#0F766E]"
              >
                Silver Gate
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={swapLocations}
            title="Swap starting point and destination"
            aria-label="Swap starting point and destination"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E2DC] bg-white text-[#57534E] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>

        <LocationPickerInput
          label="Destination"
          placeholder="e.g., Vice Chairman Office, Waiting Hall"
          value={destinationLocation}
          locations={allLocations}
          indicatorColor="red"
          onChange={setDestinationLocation}
        />

        <label className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#E4E2DC] bg-white px-3 py-2">
          <span className="flex items-center gap-2 text-xs font-medium text-[#18181B]">
            <Accessibility className="h-4 w-4 text-[#0F766E]" />
            Ground / Step-Free Only
          </span>
          <input
            type="checkbox"
            checked={accessibleOnly}
            onChange={(e) => setAccessibleOnly(e.target.checked)}
            className="h-4 w-4 rounded border-stone-300 text-[#0F766E] focus:ring-[#0F766E]"
          />
        </label>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            disabled={isCalculating}
            onClick={handleFindRoute}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#115E59] disabled:opacity-60"
          >
            {isCalculating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
            Find Route
          </button>

          {(route || startLocation || destinationLocation) && (
            <button
              type="button"
              onClick={() => {
                setStartLocation(null);
                setDestinationLocation(null);
                clearRoute();
              }}
              aria-label="Clear Route"
              title="Clear Route"
              className="inline-flex items-center justify-center rounded-lg border border-[#E4E2DC] bg-white px-3 py-2.5 text-sm font-medium text-[#57534E] hover:bg-stone-100 hover:text-[#18181B]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {routeError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{routeError}</span>
        </div>
      )}

      {/* Sample Routes Based on User's Layout */}
      <div className="rounded-xl border border-[#E4E2DC] bg-white p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
          <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" />
          Quick Campus Routes
        </div>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() =>
              applySampleRoute(quickPresets.mainAccess?.id, quickPresets.vcOffice?.id)
            }
            className="rounded-lg border border-stone-100 bg-[#F6F5F1] px-2.5 py-2 text-left text-xs transition-colors hover:border-[#0F766E]/40 hover:bg-teal-50/50"
          >
            <div className="font-semibold text-[#18181B]">
              Main Access → Vice Chairman Office
            </div>
            <div className="text-[11px] text-[#57534E]">
              Opposite Principal, inside Accounts Section
            </div>
          </button>
          <button
            type="button"
            onClick={() =>
              applySampleRoute(quickPresets.silverGate?.id, quickPresets.aoOffice?.id)
            }
            className="rounded-lg border border-stone-100 bg-[#F6F5F1] px-2.5 py-2 text-left text-xs transition-colors hover:border-[#0F766E]/40 hover:bg-teal-50/50"
          >
            <div className="font-semibold text-[#18181B]">
              Silver Gate → AO Office
            </div>
            <div className="text-[11px] text-[#57534E]">
              Via Placement &amp; Exam Section (right turn)
            </div>
          </button>
          <button
            type="button"
            onClick={() =>
              applySampleRoute(quickPresets.stationary?.id, quickPresets.principal?.id)
            }
            className="rounded-lg border border-stone-100 bg-[#F6F5F1] px-2.5 py-2 text-left text-xs transition-colors hover:border-[#0F766E]/40 hover:bg-teal-50/50"
          >
            <div className="font-semibold text-[#18181B]">
              Stationary Shop → Principal Office
            </div>
            <div className="text-[11px] text-[#57534E]">
              Block B Right Side connector to Block A
            </div>
          </button>
          <button
            type="button"
            onClick={() =>
              applySampleRoute(quickPresets.waiting?.id, quickPresets.firstFloor?.id)
            }
            className="rounded-lg border border-stone-100 bg-[#F6F5F1] px-2.5 py-2 text-left text-xs transition-colors hover:border-[#0F766E]/40 hover:bg-teal-50/50"
          >
            <div className="font-semibold text-[#18181B]">
              Waiting Hall → Block A First Floor
            </div>
            <div className="text-[11px] text-[#57534E]">
              Via Block B Connection Stairs
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
