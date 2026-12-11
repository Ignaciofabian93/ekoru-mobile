import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

import {
  DEFAULT_EXPLORE_RADIUS_KM,
  type ExploreRadiusKm,
  isExploreRadius,
} from "@/constants/explore";

const LOCATION_KEY = "explore_location";
const RADIUS_KEY = "explore_radius";

/**
 * Where the user is exploring from — the web app's `ExploreLocation` cookie.
 * The comuna name is for display; the coordinates are what `countiesNear`
 * searches from.
 */
export type ExploreLocation = {
  county: string;
  latitude: number;
  longitude: number;
};

interface ExploreLocationState {
  location: ExploreLocation | null;
  radius: ExploreRadiusKm;
  isHydrated: boolean;
  setLocation: (location: ExploreLocation) => void;
  setRadius: (radius: ExploreRadiusKm) => void;
  hydrate: () => Promise<void>;
}

function parseLocation(raw: string | null): ExploreLocation | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ExploreLocation>;
    const { county, latitude, longitude } = value;
    if (typeof county !== "string" || !county) return null;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    return { county, latitude: latitude as number, longitude: longitude as number };
  } catch {
    return null;
  }
}

const useExploreLocationStore = create<ExploreLocationState>()((set) => ({
  location: null,
  radius: DEFAULT_EXPLORE_RADIUS_KM,
  isHydrated: false,

  setLocation: (location) => {
    set({ location });
    void SecureStore.setItemAsync(LOCATION_KEY, JSON.stringify(location)).catch(() => {});
  },

  setRadius: (radius) => {
    set({ radius });
    void SecureStore.setItemAsync(RADIUS_KEY, String(radius)).catch(() => {});
  },

  hydrate: async () => {
    try {
      const [rawLocation, rawRadius] = await Promise.all([
        SecureStore.getItemAsync(LOCATION_KEY),
        SecureStore.getItemAsync(RADIUS_KEY),
      ]);
      const radius = Number(rawRadius);
      set({
        location: parseLocation(rawLocation),
        radius: isExploreRadius(radius) ? radius : DEFAULT_EXPLORE_RADIUS_KM,
        isHydrated: true,
      });
    } catch {
      set({ isHydrated: true });
    }
  },
}));

export default useExploreLocationStore;
