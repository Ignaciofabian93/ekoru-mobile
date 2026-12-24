import type { AnyListingForm, ListingForm, ListingValues, SavedListing } from "../types";

/** Checks a form against its own fields; the screens then treat them all alike. */
const defineForm = <V extends ListingValues, L extends SavedListing>(form: ListingForm<V, L>) =>
  form as unknown as AnyListingForm;

export default defineForm;
