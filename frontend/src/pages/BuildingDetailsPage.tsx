import { ArrowLeft, Building2, Layers, Loader2, Navigation } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useNavigatorStore } from '../store/useNavigatorStore';
import { BuildingDetails } from '../types/campus';
import { getRoomMeta } from '../utils/roomStyles';

export function BuildingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { allLocations, setDestinationLocation } = useNavigatorStore();

  const [building, setBuilding] = useState<BuildingDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setBuilding(null);
    setError(null);
    api
      .getBuildingDetails(id)
      .then((res) => {
        if (mounted) setBuilding(res);
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Building not found.');
        }
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p className="font-semibold">{error}</p>
        <Link to="/" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Campus Map
        </Link>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  const handleNavigateToBuilding = () => {
    const loc = allLocations.find((l) => l.id === building.id && l.kind === 'building');
    if (loc) {
      setDestinationLocation(loc);
      navigate('/');
    }
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Campus Overview
        </Link>
      </div>

      {/* Building Hero Card */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white shadow-sm"
              style={{ backgroundColor: building.accent_color }}
            >
              {building.code}
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A]">{building.name}</h1>
              <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                {building.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleNavigateToBuilding}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Navigation className="h-4 w-4 text-[#2563EB]" />
              Navigate to Building
            </button>
            {building.floors[0] && (
              <Link
                to={`/floor-plan/${building.floors[0].id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#115E59]"
              >
                <Layers className="h-4 w-4" />
                Open Floor Plan
              </Link>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Departments
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {building.departments.map((dept) => (
                <span
                  key={dept}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-[#0F172A]"
                >
                  <Building2 className="h-3.5 w-3.5 text-[#64748B]" />
                  {dept}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Available Facilities ({building.roomCount} mapped spaces)
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {building.facilities.map((fac) => {
                const meta = getRoomMeta(fac);
                return (
                  <span
                    key={fac}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${meta.badgeBg} ${meta.badgeText}`}
                  >
                    {meta.label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Floors List */}
      <section>
        <h2 className="mb-3 text-sm font-bold text-[#0F172A]">
          Building Floors ({building.floors.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {building.floors.map((floor) => (
            <Link
              key={floor.id}
              to={`/floor-plan/${floor.id}`}
              className="group flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-2xs transition-all hover:border-[#2563EB] hover:shadow-md"
            >
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  Level {floor.floor_number}
                </div>
                <div className="mt-0.5 text-base font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                  {floor.floor_name}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E]">
                <Layers className="h-3.5 w-3.5" />
                Explore
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
