import {
  Accessibility,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Footprints,
  Layers,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { RouteStep } from '../types/campus';

export function RoutePanel() {
  const navigate = useNavigate();
  const {
    route,
    activeStepIndex,
    setActiveStepIndex,
    clearRoute,
    setMobileSheetOpen,
  } = useNavigatorStore();

  if (!route) return null;

  const handleSelectStep = (idx: number, step: RouteStep) => {
    setActiveStepIndex(idx);
    if (step.floor_id) {
      navigate(`/floor-plan/${step.floor_id}`);
    } else {
      navigate('/');
    }
    setMobileSheetOpen(false);
  };

  const handleJumpSegment = (floorId: string | null) => {
    const firstStepIdx = route.steps.findIndex((s) => s.floor_id === floorId);
    if (firstStepIdx >= 0) setActiveStepIndex(firstStepIdx);
    if (floorId) {
      navigate(`/floor-plan/${floorId}`);
    } else {
      navigate('/');
    }
    setMobileSheetOpen(false);
  };

  const currentStep =
    activeStepIndex !== null ? route.steps[activeStepIndex] : route.steps[0];

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-2 border-b border-[#E4E2DC] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#18181B]">Directions</h2>
            {route.accessibleOnly && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
                <Accessibility className="h-3 w-3" />
                Step-Free
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#57534E]">
            <span className="font-semibold text-[#15803D]">{route.startLocation.name}</span>
            {' → '}
            <span className="font-semibold text-[#B91C1C]">
              {route.destinationLocation.name}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={clearRoute}
          aria-label="Close directions"
          className="rounded-lg p-1 text-[#57534E] hover:bg-stone-100 hover:text-[#18181B]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-[#E4E2DC] bg-[#F6F5F1] p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] text-[#57534E]">
            <Footprints className="h-3.5 w-3.5 text-[#0F766E]" />
            Distance
          </div>
          <div className="font-mono-code mt-0.5 text-sm font-bold text-[#18181B]">
            {route.distance} m
          </div>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-[#F6F5F1] p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] text-[#57534E]">
            <Clock className="h-3.5 w-3.5 text-[#0F766E]" />
            Walk Time
          </div>
          <div className="font-mono-code mt-0.5 text-sm font-bold text-[#18181B]">
            {route.estimatedTime} min
          </div>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-[#F6F5F1] p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] text-[#57534E]">
            <Layers className="h-3.5 w-3.5 text-[#0F766E]" />
            Stages
          </div>
          <div className="font-mono-code mt-0.5 text-sm font-bold text-[#18181B]">
            {route.segments.length}
          </div>
        </div>
      </div>

      {/* Floor / Outdoor Segment Switcher */}
      <div>
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#57534E]">
          Route Stages
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {route.segments.map((seg, i) => (
            <div key={`${seg.floor_id ?? 'outdoor'}-${i}`} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleJumpSegment(seg.floor_id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  currentStep?.floor_id === seg.floor_id
                    ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                    : 'border-[#E4E2DC] bg-white text-[#18181B] hover:border-[#0F766E]/50'
                }`}
              >
                {seg.floor_id
                  ? `${seg.building_name.split(' — ')[0]} · ${seg.floor_name}`
                  : 'Outdoor Campus'}
              </button>
              {i < route.segments.length - 1 && (
                <ArrowRight className="h-3 w-3 text-[#A8A29E]" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Navigation Controls */}
      <div className="flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#F6F5F1] px-2.5 py-1.5">
        <button
          type="button"
          disabled={!activeStepIndex || activeStepIndex <= 0}
          onClick={() => {
            const prevIdx = Math.max(0, (activeStepIndex ?? 0) - 1);
            handleSelectStep(prevIdx, route.steps[prevIdx]);
          }}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#18181B] hover:bg-white disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <span className="font-mono-code text-xs font-semibold text-[#57534E]">
          Step {(activeStepIndex ?? 0) + 1} / {route.steps.length}
        </span>
        <button
          type="button"
          disabled={
            activeStepIndex !== null && activeStepIndex >= route.steps.length - 1
          }
          onClick={() => {
            const nextIdx = Math.min(
              route.steps.length - 1,
              (activeStepIndex ?? 0) + 1
            );
            handleSelectStep(nextIdx, route.steps[nextIdx]);
          }}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#18181B] hover:bg-white disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Step-by-Step Sequential List */}
      <ol className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {route.steps.map((step, idx) => {
          const isActive = activeStepIndex === idx;
          const isStart = idx === 0;
          const isEnd = idx === route.steps.length - 1;

          return (
            <li key={step.stepNumber}>
              <button
                type="button"
                onClick={() => handleSelectStep(idx, step)}
                className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                  isActive
                    ? 'border-[#0F766E] bg-teal-50/70 shadow-xs'
                    : 'border-[#E4E2DC] bg-white hover:border-stone-300'
                }`}
              >
                <span
                  className={`font-mono-code mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                    isStart
                      ? 'bg-[#15803D]'
                      : isEnd
                      ? 'bg-[#B91C1C]'
                      : 'bg-[#0369A1]'
                  }`}
                >
                  {step.stepNumber}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium leading-relaxed text-[#18181B]">
                    {step.instruction}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#57534E]">
                    <span>
                      {step.floor_id ? `${step.floor_name}` : 'Outdoor Walkway'}
                    </span>
                    {step.transitionType && (
                      <span className="rounded bg-stone-100 px-1.5 py-0.5 font-medium capitalize text-[#18181B]">
                        {step.transitionType}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
