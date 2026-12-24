import type { ListingType } from "@/types/general";

export const LISTING_STATUSES = ["active", "drafts", "sold"] as const;

export type ListingStatus = (typeof LISTING_STATUSES)[number];

interface Listed {
  name: string;
  images: string[];
  isActive: boolean;
}

interface MyProduct extends Listed {
  id: number;
  price: number;
  soldAt: string | null;
}

interface MyStoreProduct extends Listed {
  id: number;
  price: number;
  hasOffer: boolean;
  offerPrice: number | null;
  stock: number;
}

interface MyService extends Listed {
  id: string;
  /** Nothing when each job is quoted. */
  price: number | null;
}

/** What the seller's list shows of each kind of listing. */
export type MyListing<T extends ListingType = ListingType> = T extends "PRODUCT"
  ? MyProduct
  : T extends "STORE_PRODUCT"
    ? MyStoreProduct
    : MyService;

/** A sold one stays in the list for some days, whether it is active or not. */
export function listingStatus({
  isActive,
  soldAt,
}: {
  isActive: boolean;
  soldAt?: string | null;
}): ListingStatus {
  if (soldAt) return "sold";
  return isActive ? "active" : "drafts";
}
