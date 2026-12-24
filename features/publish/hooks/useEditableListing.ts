import { useCurrentSellerId } from "@/store/useAuthStore";
import { useQuery } from "@apollo/client/react";
import type { AnyListingForm, SavedListing } from "../types";

/** One of the seller's own listings, as it is now; nothing when it is someone else's. */
export default function useEditableListing({ query }: AnyListingForm, id: string) {
  const sellerId = useCurrentSellerId();
  const { data, loading, error, refetch } = useQuery<{ listing: SavedListing | null }>(query, {
    variables: { id },
    skip: !id,
    fetchPolicy: "network-only",
  });
  const listing = data?.listing;
  return { listing: listing?.sellerId === sellerId ? listing : null, loading, error, refetch };
}
