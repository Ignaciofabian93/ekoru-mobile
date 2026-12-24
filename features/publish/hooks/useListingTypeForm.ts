import type { ListingType } from "@/types/general";
import { useLocalSearchParams } from "expo-router";
import { LISTING_FORMS } from "../forms";

/** The form of the kind of listing in the route; second-hand unless it says otherwise. */
export default function useListingTypeForm() {
  const { type } = useLocalSearchParams<{ type?: ListingType }>();
  return LISTING_FORMS[type ?? "PRODUCT"] ?? LISTING_FORMS.PRODUCT;
}
