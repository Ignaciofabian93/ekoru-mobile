import { GET_MY_PRODUCTS } from "@/graphql/marketplace/queries";
import { GET_MY_SERVICES } from "@/graphql/services/queries";
import { GET_MY_STORE_PRODUCTS } from "@/graphql/stores/queries";
import { useCurrentSellerId } from "@/store/useAuthStore";
import type { ListingType } from "@/types/general";
import { useState } from "react";
import { listingStatus, type ListingStatus, type MyListing } from "../utils/listings";
import useRecords from "./useRecords";

const QUERIES = {
  PRODUCT: GET_MY_PRODUCTS,
  STORE_PRODUCT: GET_MY_STORE_PRODUCTS,
  SERVICE: GET_MY_SERVICES,
} satisfies Record<ListingType, unknown>;

/** The most the API gives at once; the same as the web. */
const PAGE_SIZE = 100;

/** What the signed-in seller has published of one kind, by where it stands. */
export default function useMyListings<T extends ListingType>(type: T) {
  const sellerId = useCurrentSellerId() ?? "";
  const [status, setStatus] = useState<ListingStatus>("active");
  const { items, ...query } = useRecords<MyListing<T>>(QUERIES[type], "listings", {
    sellerId,
    pageSize: PAGE_SIZE,
  });

  const byStatus = (wanted: ListingStatus) => items.filter((item) => listingStatus(item) === wanted);

  return {
    ...query,
    status,
    setStatus,
    listings: byStatus(status),
    countOf: (wanted: ListingStatus) => byStatus(wanted).length,
  };
}
