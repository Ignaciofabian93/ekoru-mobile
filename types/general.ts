/** The catalog a listing is in. */
export type ListingType = "PRODUCT" | "STORE_PRODUCT" | "SERVICE";

/** Where a page sits in a list the server pages. */
export interface PageInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
}

/** A category's name in the reader's language, with the slug of its page. */
export interface NamedSlug {
  id: number;
  name: string;
  slug: string;
}
