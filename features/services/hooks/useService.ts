import { GET_SERVICE_BY_ID } from "@/graphql/services/queries";
import type { ServicePricing } from "@/types/enums";
import type { SellerLike } from "@/types/user";
import { useQuery } from "@apollo/client/react";

export interface ServiceFaq {
  id: string;
  question: string;
  answer: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string | null;
  totalPrice: number;
  discountPercentage: number | null;
  validityDays: number | null;
  items: { id: string; quantity: number; serviceName: string | null }[];
}

/** What a service's page shows; a provider can publish with most of it still empty. */
export interface ServiceDetail {
  id: string;
  name: string;
  description: string | null;
  sellerId: string;
  pricingType: ServicePricing | null;
  basePrice: number | null;
  /** In the provider's own words, e.g. "50.000–150.000". */
  priceRange?: string | null;
  /** In minutes. */
  duration: number | null;
  images?: string[] | null;
  /** Its own first photo, or the provider's logo when it has none. */
  displayImage?: string | null;
  isActive?: boolean;
  isCurrentlyAvailable: boolean | null;
  advanceBookingDays: number | null;
  /** Kilometres the provider travels. */
  serviceRadius: number | null;
  serviceLocations: string[] | null;
  isRemoteService: boolean | null;
  averageRating: number | null;
  reviewCount: number | null;
  seller: SellerLike;
  serviceCategory: { subCategory: string | null } | null;
  faqs: ServiceFaq[] | null;
  packages: ServicePackage[] | null;
}

export default function useService(id: string) {
  const { data, loading, error, refetch } = useQuery<{ getService: ServiceDetail | null }>(
    GET_SERVICE_BY_ID,
    {
      variables: { id },
      skip: !id,
    },
  );
  return { service: data?.getService ?? null, loading, error, refetch };
}
