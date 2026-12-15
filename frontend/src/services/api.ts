import {
  Building,
  BuildingDetails,
  CampusMapData,
  Floor,
  FloorDetails,
  RouteResult,
  SearchableLocation,
} from '../types/campus';

const API_BASE = '/api';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getBuildings: () => requestJson<Building[]>('/buildings'),
  getBuildingDetails: (id: string) => requestJson<BuildingDetails>(`/buildings/${encodeURIComponent(id)}`),
  getBuildingFloors: (id: string) => requestJson<Floor[]>(`/buildings/${encodeURIComponent(id)}/floors`),
  getFloorDetails: (id: string) => requestJson<FloorDetails>(`/floors/${encodeURIComponent(id)}`),
  getCampusMap: () => requestJson<CampusMapData>('/campus-map'),
  searchLocations: (q: string, category?: string) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category && category !== 'all') params.set('category', category);
    return requestJson<SearchableLocation[]>(`/locations/search?${params.toString()}`);
  },
  calculateRoute: (payload: {
    start: string;
    destination: string;
    accessibleOnly: boolean;
  }) =>
    requestJson<RouteResult>('/routes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
