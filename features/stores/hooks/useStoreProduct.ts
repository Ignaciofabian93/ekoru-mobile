import { GET_STORE_PRODUCT_BY_ID } from "@/graphql/stores/queries";
import type { DimensionUnit, WeightUnit } from "@/types/enums";
import type { SellerLike } from "@/types/user";
import { useQuery } from "@apollo/client/react";
import type { StoreProductMaterial } from "../types";

/** What a store product's page shows. */
export interface StoreProductDetail {
  id: number | string;
  name: string;
  description?: string | null;
  price: number;
  hasOffer?: boolean;
  offerPrice?: number | null;
  stock?: number;
  images?: string[];
  brand?: string | null;
  color?: string | null;
  weight?: number | null;
  weightUnit?: WeightUnit | null;
  length?: number | null;
  width?: number | null;
  height?: number | null;
  dimensionUnit?: DimensionUnit | null;
  recycledContent?: number | null;
  warranty?: boolean | null;
  /** In months. */
  warrantyDuration?: number | null;
  features?: string[] | null;
  isActive?: boolean;
  sellerId: string;
  averageRating?: number;
  reviewsNumber?: number;
  materials?: StoreProductMaterial[] | null;
  seller?: SellerLike;
}

export default function useStoreProduct(id: string) {
  const { data, loading, error, refetch } = useQuery<{ getStoreProductById: StoreProductDetail | null }>(
    GET_STORE_PRODUCT_BY_ID,
    { variables: { id }, skip: !id },
  );
  return { product: data?.getStoreProductById ?? null, loading, error, refetch };
}
