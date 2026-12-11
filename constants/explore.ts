/** How far the home screen's "near you" rails reach, in km (web `EXPLORE_RADIUS_OPTIONS_KM`). */
export const EXPLORE_RADIUS_OPTIONS_KM = [5, 10, 25, 50] as const;

export type ExploreRadiusKm = (typeof EXPLORE_RADIUS_OPTIONS_KM)[number];

export const DEFAULT_EXPLORE_RADIUS_KM: ExploreRadiusKm = 10;

export const isExploreRadius = (value: unknown): value is ExploreRadiusKm =>
  (EXPLORE_RADIUS_OPTIONS_KM as readonly unknown[]).includes(value);
