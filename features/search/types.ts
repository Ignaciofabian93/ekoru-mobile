import type { ListingType } from "@/types/general";

/** What every hit has, from any of the catalogs. */
export interface SearchResultItem {
  id: number;
  type: ListingType;
  name: string;
  price?: number | null;
  offerPrice?: number | null;
  hasOffer: boolean;
  images?: string[] | null;
}

export interface SearchResponse {
  searchId?: number | null;
  items: SearchResultItem[];
  pageInfo: { currentPage: number; totalPages: number; totalItems: number };
}
