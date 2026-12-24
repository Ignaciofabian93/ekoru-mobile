import { GET_PRODUCT_BY_ID } from "@/graphql/marketplace/queries";
import type { ProductCondition } from "@/types/enums";
import type { SellerLike } from "@/types/user";
import { useQuery } from "@apollo/client/react";
import type { EnvironmentalImpact } from "../types";

/** What a product's page shows. */
export interface ProductDetail {
  id: string;
  name: string;
  description?: string;
  brand?: string;
  color?: string;
  price: number;
  images?: string[];
  condition: ProductCondition;
  isExchangeable: boolean;
  isActive?: boolean;
  /** What the owner would take in exchange. */
  interests: string[];
  reservedUntil?: string | null;
  soldAt?: string | null;
  sellerId: string;
  environmentalImpact?: EnvironmentalImpact;
  seller?: SellerLike;
}

export default function useProduct(id: string) {
  const { data, loading, error, refetch } = useQuery<{
    getProductById: ProductDetail | null;
  }>(GET_PRODUCT_BY_ID, {
    variables: { id },
    skip: !id,
    fetchPolicy: "cache-and-network",
  });

  return { product: data?.getProductById ?? null, loading, error, refetch };
}
