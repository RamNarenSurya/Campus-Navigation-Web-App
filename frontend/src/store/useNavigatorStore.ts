import { create } from 'zustand';
import { api } from '../services/api';
import { RouteResult, SearchableLocation } from '../types/campus';

interface NavigatorState {
  allLocations: SearchableLocation[];
  locationsLoaded: boolean;
  startLocation: SearchableLocation | null;
  destinationLocation: SearchableLocation | null;
  accessibleOnly: boolean;
  route: RouteResult | null;
  isCalculating: boolean;
  routeError: string | null;
  activeStepIndex: number | null;
  mobileSheetOpen: boolean;

  preloadLocations: () => Promise<void>;
  setStartLocation: (loc: SearchableLocation | null) => void;
  setDestinationLocation: (loc: SearchableLocation | null) => void;
  swapLocations: () => void;
  setAccessibleOnly: (accessible: boolean) => void;
  findRoute: () => Promise<RouteResult | null>;
  clearRoute: () => void;
  setActiveStepIndex: (index: number | null) => void;
  setMobileSheetOpen: (open: boolean) => void;
}

export const useNavigatorStore = create<NavigatorState>((set, get) => ({
  allLocations: [],
  locationsLoaded: false,
  startLocation: null,
  destinationLocation: null,
  accessibleOnly: false,
  route: null,
  isCalculating: false,
  routeError: null,
  activeStepIndex: null,
  mobileSheetOpen: false,

  preloadLocations: async () => {
    if (get().locationsLoaded) return;
    try {
      const locs = await api.searchLocations('');
      set({ allLocations: locs, locationsLoaded: true });
    } catch {
      // Handled gracefully when search is retried
    }
  },

  setStartLocation: (loc) => {
    set({ startLocation: loc, routeError: null });
    const { destinationLocation, findRoute } = get();
    if (loc && destinationLocation) {
      void findRoute();
    }
  },

  setDestinationLocation: (loc) => {
    set({ destinationLocation: loc, routeError: null });
    const { startLocation, findRoute } = get();
    if (startLocation && loc) {
      void findRoute();
    }
  },

  swapLocations: () => {
    const { startLocation, destinationLocation, findRoute } = get();
    set({
      startLocation: destinationLocation,
      destinationLocation: startLocation,
      routeError: null,
    });
    if (startLocation && destinationLocation) {
      void findRoute();
    }
  },

  setAccessibleOnly: (accessible) => {
    set({ accessibleOnly: accessible, routeError: null });
    const { startLocation, destinationLocation, findRoute } = get();
    if (startLocation && destinationLocation) {
      void findRoute();
    }
  },

  findRoute: async () => {
    const { startLocation, destinationLocation, accessibleOnly } = get();
    if (!startLocation || !destinationLocation) {
      set({
        routeError: 'Please choose both a starting point and a destination.',
      });
      return null;
    }

    set({ isCalculating: true, routeError: null });
    try {
      const result = await api.calculateRoute({
        start: startLocation.id,
        destination: destinationLocation.id,
        accessibleOnly,
      });
      set({
        route: result,
        isCalculating: false,
        activeStepIndex: 0,
        routeError: null,
      });
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to calculate route.';
      set({
        route: null,
        isCalculating: false,
        routeError: message,
        activeStepIndex: null,
      });
      return null;
    }
  },

  clearRoute: () => {
    set({
      route: null,
      routeError: null,
      activeStepIndex: null,
    });
  },

  setActiveStepIndex: (index) => set({ activeStepIndex: index }),
  setMobileSheetOpen: (open) => set({ mobileSheetOpen: open }),
}));
