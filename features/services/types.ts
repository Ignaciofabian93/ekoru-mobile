import type { NamedSlug } from "@/types/general";
import type { SellerLike } from "@/types/user";

export interface ServiceCatalogItem extends NamedSlug {
  subCategoryItems: NamedSlug[];
}

export interface ServiceSubCategoryDetail {
  /** The category it is in. */
  serviceCategoryId: number;
  subCategory: string;
  translation: { subCategory: string } | null;
}

export interface ServiceCategoryDetail {
  id: number;
  category: string;
  translation: { category: string } | null;
  subcategories: { translation: { subCategory: string; slug: string } | null }[];
}

/** What a service's card shows. */
export interface ServiceNode {
  id: string;
  name: string;
  description: string | null;
  basePrice: number | null;
  /** In minutes. */
  duration: number | null;
  /** Its first photo, or the provider's logo when it has none. */
  displayImage?: string | null;
  averageRating: number | null;
  reviewCount: number | null;
  isLiked?: boolean;
  serviceCategory: { subCategory: string | null } | null;
  seller: SellerLike;
}
