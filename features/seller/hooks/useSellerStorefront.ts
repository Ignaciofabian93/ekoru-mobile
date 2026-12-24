import { useFragment, useQuery } from "@apollo/client/react";
import type { DocumentNode } from "graphql";

import type { Product } from "@/features/marketplace/types";
import type { ServiceNode } from "@/features/services/types";
import type { StoreListProduct } from "@/features/stores/types";
import { GET_SELLER_STOREFRONT } from "@/graphql/marketplace/queries";
import { GET_SERVICES_BY_SELLER } from "@/graphql/services/queries";
import { GET_STORE_PRODUCTS_BY_SELLER } from "@/graphql/stores/queries";
import { SELLER_HEADER_FRAGMENT } from "@/graphql/users/fragments";
import { GET_SELLER } from "@/graphql/users/queries";
import type { PublicSeller } from "@/types/user";

/** Its owner gets the paused and sold ones too, but this page is what everyone sees. */
function useListings<T>(query: DocumentNode, root: string, variables: Record<string, unknown>) {
  type Node = T & { isActive?: boolean; soldAt?: string | null };
  const { data, loading, error, refetch } = useQuery<Record<string, { nodes: Node[] } | null>>(query, {
    variables: { page: 1, pageSize: 100, ...variables },
    fetchPolicy: "cache-and-network",
  });
  const nodes = data?.[root]?.nodes.filter((node) => node.isActive !== false && !node.soldAt) ?? [];
  return { nodes, loading, error, refetch };
}

/** Everything a seller offers: second-hand products, store products and services. */
export default function useSellerStorefront(sellerId: string) {
  const products = useListings<Product & { productCategoryId: number | null }>(
    GET_SELLER_STOREFRONT,
    "getProductsBySeller",
    { sellerId },
  );
  const storeProducts = useListings<StoreListProduct & { storeSubCategory: { id: number } | null }>(
    GET_STORE_PRODUCTS_BY_SELLER,
    "getStoreProductsBySeller",
    { sellerId },
  );
  const services = useListings<ServiceNode & { serviceCategory: { id: number } | null }>(
    GET_SERVICES_BY_SELLER,
    "getServicesBySeller",
    {
      sellerId,
      isActive: true,
    },
  );
  const details = useQuery<{ getSeller: PublicSeller | null }>(GET_SELLER, {
    variables: { id: sellerId },
    fetchPolicy: "cache-and-network",
  });
  const queries = [products, storeProducts, services, details];

  // The card that led here left the seller's name and photo in the cache: they show at once.
  const { data: header } = useFragment<PublicSeller>({
    fragment: SELLER_HEADER_FRAGMENT,
    from: { __typename: "Seller", id: sellerId },
  });

  return {
    seller: details.data?.getSeller ?? (header?.id ? (header as PublicSeller) : null),
    products: products.nodes,
    storeProducts: storeProducts.nodes,
    services: services.nodes,
    categoryCount: new Set([
      ...products.nodes.map((node) => `product-${node.productCategoryId}`),
      ...storeProducts.nodes.map((node) => `store-${node.storeSubCategory?.id}`),
      ...services.nodes.map((node) => `service-${node.serviceCategory?.id}`),
    ]).size,
    loading: queries.some(({ loading }) => loading),
    error: queries.find(({ error }) => error)?.error,
    refetch: () => queries.forEach(({ refetch }) => void refetch()),
  };
}
