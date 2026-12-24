import { TRACK_ITEM_VIEW, TRACK_SEARCH_CLICK } from "@/graphql/search/mutations";
import client from "@/lib/apollo";
import type { ListingType } from "@/types/general";

/** Sent without the install and session ids of the other requests: unidentified counts need no consent (Ley 21.719). */
const ANONYMOUS = { anonymous: true };

export type ViewSource = "SEARCH" | "CATALOG" | "SELLER" | "HOME" | "ITEM" | "EXTERNAL" | "OTHER";

export function trackItemView(input: { itemType: ListingType; itemId: number; source: ViewSource }): void {
  client
    .mutate({ mutation: TRACK_ITEM_VIEW, variables: { input }, context: ANONYMOUS })
    .catch(() => undefined);
}

export function trackSearchClick(input: {
  searchId: number;
  itemType: ListingType;
  itemId: number;
  position: number;
}): void {
  client
    .mutate({ mutation: TRACK_SEARCH_CLICK, variables: { input }, context: ANONYMOUS })
    .catch(() => undefined);
}
