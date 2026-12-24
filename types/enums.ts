// Subscription Plans
export type PersonSubscriptionPlan = "FREEMIUM" | "BASIC" | "ADVANCED";

export type BusinessSubscriptionPlan = "FREEMIUM" | "STARTUP" | "BASIC" | "ADVANCED" | "EXPERT";

// Seller Types
export type SellerType = "PERSON" | "STARTUP" | "COMPANY";

// Business Types
export type BusinessType = "RETAIL" | "SERVICES" | "MIXED";

// Product Related
export type ProductCondition =
  | "NEW"
  | "OPEN_BOX"
  | "LIKE_NEW"
  | "GOOD"
  | "FAIR"
  | "POOR"
  | "FOR_PARTS"
  | "REFURBISHED";

export type Badge =
  | "POPULAR"
  | "DISCOUNTED"
  | "WOMAN_OWNED"
  | "BEST_SELLER"
  | "TOP_RATED"
  | "COMMUNITY_FAVORITE"
  | "LIMITED_TIME_OFFER"
  | "FLASH_SALE"
  | "BEST_VALUE"
  | "HANDMADE"
  | "SUSTAINABLE"
  | "SUPPORTS_CAUSE"
  | "FAMILY_BUSINESS"
  | "CHARITY_SUPPORT"
  | "LIMITED_STOCK"
  | "SEASONAL"
  | "FREE_SHIPPING"
  | "FOR_REPAIR"
  | "REFURBISHED"
  | "EXCHANGEABLE"
  | "LAST_PRICE"
  | "FOR_GIFT"
  | "OPEN_TO_OFFERS"
  | "OPEN_BOX"
  | "CRUELTY_FREE"
  | "DELIVERED_TO_HOME"
  | "IN_HOUSE_PICKUP"
  | "IN_MID_POINT_PICKUP";

// Store products
export type ProductSize = "XS" | "S" | "M" | "L" | "XL";

export type WeightUnit = "KG" | "G" | "LB" | "OZ";

export type DimensionUnit = "CM" | "M" | "MM" | "INCH" | "FOOT";

export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED"
  | "EXPIRED";

// Service Related
export type ServicePricing = "FIXED" | "QUOTATION" | "HOURLY" | "PACKAGE";

// Contact and Communication
export type ContactMethod = "EMAIL" | "WHATSAPP" | "PHONE" | "INSTAGRAM" | "FACEBOOK" | "WEBSITE" | "TIKTOK";
