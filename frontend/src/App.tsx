import { ChevronDown, Map, Navigation, Search, X } from 'lucide-react';
import { useEffect } from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { NavigationSidebarContent } from './components/NavigationSidebar';
import { RoutePanel } from './components/RoutePanel';
import { BuildingDetailsPage } from './pages/BuildingDetailsPage';
import { FloorPlanPage } from './pages/FloorPlanPage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { useNavigatorStore } from './store/useNavigatorStore';

function AppShell() {
  const {
    preloadLocations,
    route,
    mobileSheetOpen,
    setMobileSheetOpen,
  } = useNavigatorStore();

  useEffect(() => {
    void preloadLocations();
  }, [preloadLocations]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F1] text-[#18181B]">
      <Navbar />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 gap-4 px-3 py-4 sm:px-4">
        {/* Desktop Left Navigation Sidebar */}
        <aside
          aria-label="Route Planner"
          className="hidden w-80 shrink-0 flex-col rounded-xl border border-[#E4E2DC] bg-white p-4 shadow-2xs lg:flex max-h-[calc(100vh-6rem)] overflow-y-auto"
        >
          <NavigationSidebarContent />
        </aside>

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/buildings/:id" element={<BuildingDetailsPage />} />
            <Route path="/floor-plan/:floorId" element={<FloorPlanPage />} />
            <Route path="/search" element={<SearchPage />} />
          </Routes>
        </main>

        {/* Desktop Right Route Instructions Panel */}
        {route && (
          <aside
            aria-label="Step-by-step Navigation Instructions"
            className="hidden w-80 shrink-0 flex-col rounded-xl border border-[#E4E2DC] bg-white p-4 shadow-2xs xl:flex max-h-[calc(100vh-6rem)]"
          >
            <RoutePanel />
          </aside>
        )}
      </div>

      {/* Tablet/Medium Floating Route Drawer if route exists and xl panel hidden */}
      {route && !mobileSheetOpen && (
        <div className="fixed bottom-16 right-4 z-30 xl:hidden">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
          >
            <Navigation className="h-4 w-4 text-blue-400" />
            View {route.steps.length} Directions ({route.distance} m)
          </button>
        </div>
      )}

      {/* Mobile Bottom Sheet for Route Planner & Directions */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/40 backdrop-blur-xs xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Campus Route Planner"
        >
          <div className="max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-[#E2E8F0] bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B]"
              >
                <ChevronDown className="h-4 w-4" />
                Collapse
              </button>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close drawer"
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-5">
              <div className="lg:hidden">
                <NavigationSidebarContent />
              </div>
              {route && <RoutePanel />}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="sticky bottom-0 z-30 grid grid-cols-3 border-t border-[#E2E8F0] bg-white py-1.5 md:hidden"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${
              isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
            }`
          }
        >
          <Map className="h-4 w-4" />
          Campus
        </NavLink>
        <NavLink
          to="/floor-plan/floor-a-0"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${
              isActive ? 'text-[#0F766E]' : 'text-[#57534E]'
            }`
          }
        >
          <Navigation className="h-4 w-4" />
          Floor Plans
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${
              isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
            }`
          }
        >
          <Search className="h-4 w-4" />
          Search
        </NavLink>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
