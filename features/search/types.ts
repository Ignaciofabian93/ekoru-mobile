import type { Product } from "@/features/marketplace/types";
import type { ServiceNode } from "@/features/services/types";
import type { StoreListProduct } from "@/features/stores/types";
import type { ListingType } from "@/types/general";

/** What to search in. */
export type SearchType = "ALL" | "PRODUCTS" | "SERVICES";

export type SearchSort = "RELEVANCE" | "NAME_ASC" | "NAME_DESC" | "PRICE_ASC" | "PRICE_DESC" | "RATING";

export interface SearchFilters {
  sortBy: SearchSort;
  minPrice: string;
  maxPrice: string;
  hasOffer: boolean;
  categories: string[];
}

/** A listing that matches: it comes in the field of its type, and in none once it is gone. */
export interface SearchHit {
  id: number;
  type: ListingType;
  product?: Product | null;
  storeProduct?: StoreListProduct | null;
  service?: ServiceNode | null;
}

/** How many results are of each type and category. */
export interface SearchFacets {
  types: { name: ListingType; count: number }[];
  categories: { name: string; count: number }[];
}

export interface SearchResponse {
  searchId?: number | null;
  items: SearchHit[];
  facets?: SearchFacets | null;
  pageInfo: { currentPage: number; pageSize: number; totalPages: number; totalItems: number };
}
