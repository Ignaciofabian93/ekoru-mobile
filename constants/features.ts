/** Same switches as the web; what is off shows as "coming soon" or stays hidden. */
export type FeatureKey = "community" | "blog" | "homeDelivery" | "courierShipping";

const FEATURES: Record<FeatureKey, { available: boolean }> = {
  community: { available: false },
  blog: { available: false },
  // Both wait for a delivery partner; the courier one also needs a real quote
  homeDelivery: { available: false },
  courierShipping: { available: false },
};

export const isFeatureEnabled = (key: FeatureKey): boolean => FEATURES[key].available;

/** Whether orders can be sent; until then the buyer picks them up. */
export const HAS_DELIVERY = isFeatureEnabled("homeDelivery") || isFeatureEnabled("courierShipping");
