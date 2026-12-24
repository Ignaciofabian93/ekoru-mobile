import { HAS_DELIVERY } from "@/constants/features";
import type { Badge, DimensionUnit, ProductSize, ServicePricing, WeightUnit } from "@/types/enums";

export const MAX_PHOTOS = 4;

/** The business panel takes no more than these for each product. */
export const MAX_BUSINESS_PHOTOS = 3;

/** The same as on the web. */
export const MIN_DESCRIPTION = 10;

export const SERVICE_PRICINGS: ServicePricing[] = ["FIXED", "HOURLY", "PACKAGE", "QUOTATION"];

export const PRODUCT_SIZES: ProductSize[] = ["XS", "S", "M", "L", "XL"];

export const WEIGHT_UNITS: WeightUnit[] = ["KG", "G", "LB", "OZ"];

export const DIMENSION_UNITS: DimensionUnit[] = ["CM", "M", "MM", "INCH", "FOOT"];

const ALL_TAGS: { value: Badge; emoji: string; needsDelivery?: boolean }[] = [
  { value: "SUSTAINABLE", emoji: "🌱" },
  { value: "HANDMADE", emoji: "🤝" },
  { value: "CRUELTY_FREE", emoji: "🐰" },
  { value: "REFURBISHED", emoji: "🔧" },
  { value: "FOR_REPAIR", emoji: "🛠️" },
  { value: "EXCHANGEABLE", emoji: "🔄" },
  { value: "FREE_SHIPPING", emoji: "📦", needsDelivery: true },
  { value: "OPEN_TO_OFFERS", emoji: "💬" },
  { value: "FAMILY_BUSINESS", emoji: "🏠" },
  { value: "WOMAN_OWNED", emoji: "👩" },
  { value: "SUPPORTS_CAUSE", emoji: "❤️" },
  { value: "CHARITY_SUPPORT", emoji: "🎗️" },
  { value: "IN_HOUSE_PICKUP", emoji: "📍" },
  { value: "DELIVERED_TO_HOME", emoji: "🚚", needsDelivery: true },
];

/** Tags a seller can add to a listing. */
export const LISTING_TAGS = ALL_TAGS.filter(({ needsDelivery }) => HAS_DELIVERY || !needsDelivery);
