/**
 * Feature switches — mirrors the web app's `constants/features.ts` so both
 * clients ship and hide the same sections. A switched-off section keeps its
 * place in the navigation (shown inert with a "coming soon" chip) but leads
 * nowhere, and its home hero slide / rows are dropped.
 */
export type FeatureKey = "community" | "blog";

export const FEATURES: Record<FeatureKey, { available: boolean }> = {
  community: { available: false },
  blog: { available: false },
};

export const isFeatureEnabled = (key: FeatureKey): boolean => FEATURES[key].available;
