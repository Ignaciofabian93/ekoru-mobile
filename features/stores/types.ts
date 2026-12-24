import type { NamedSlug } from "@/types/general";
import type { SellerLike } from "@/types/user";

export interface StoreCatalogCategory extends NamedSlug {
  subCategoryItems: NamedSlug[];
}

export interface StoreSubCategoryDetail {
  translation: NamedSlug | null;
}

export interface StoreCategoryDetail extends StoreSubCategoryDetail {
  storeSubCategory: StoreSubCategoryDetail[];
}

/** One material a store declares, and its share of the product, 0–100. */
export interface StoreProductMaterial {
  id: number;
  label: string;
  percentage: number;
}

/** What a store product's card shows. */
export interface StoreListProduct {
  id: number | string;
  name: string;
  price: number;
  hasOffer?: boolean;
  offerPrice?: number | null;
  images?: string[];
  averageRating?: number;
  reviewsNumber?: number;
  stock?: number;
  isLowStock?: boolean;
  isLiked?: boolean;
  materials?: StoreProductMaterial[] | null;
  seller?: SellerLike;
}
