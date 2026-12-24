import type { Deal, DealPerspective } from "@/features/deals/types";

/** Whether it waits for the viewer: a request to answer, or a hand-over to confirm. */
export function isDealWaiting(
  deal: Pick<Deal, "status" | "buyerConfirmedAt" | "sellerConfirmedAt">,
  side: DealPerspective,
): boolean {
  if (deal.status === "PROPOSED") return side === "seller";
  return deal.status === "ACCEPTED" && !(side === "seller" ? deal.sellerConfirmedAt : deal.buyerConfirmedAt);
}
