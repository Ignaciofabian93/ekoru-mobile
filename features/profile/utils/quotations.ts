import type { Tone } from "@/design/tokens";

type QuotationStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED" | "CANCELLED" | "EXPIRED";

export interface Quotation {
  id: string;
  title: string;
  description: string;
  estimatedPrice?: number | null;
  finalPrice?: number | null;
  /** Minutes. */
  estimatedDuration?: number | null;
  status: QuotationStatus;
  clientNotes?: string | null;
  providerNotes?: string | null;
  declineReason?: string | null;
  /** Set once the client paid the accepted quote. */
  paidAt?: string | null;
  createdAt: string;
  service?: { name: string } | null;
}

/** The provider's answer to a request. */
export interface QuoteReply {
  id: string;
  estimatedPrice: number;
  estimatedDuration?: number;
  providerNotes?: string;
}

export const QUOTATION_TONE: Record<QuotationStatus, Tone> = {
  PENDING: "amber",
  ACCEPTED: "emerald",
  DECLINED: "red",
  COMPLETED: "emerald",
  CANCELLED: "gray",
  EXPIRED: "gray",
};

/** The final price once set, else the provider's estimate. */
export const quotedPrice = (q: Pick<Quotation, "finalPrice" | "estimatedPrice">): number | null =>
  q.finalPrice ?? q.estimatedPrice ?? null;

/** Whether the client can pay it now; the API checks the same. */
export const isPayable = (
  q: Pick<Quotation, "status" | "paidAt" | "finalPrice" | "estimatedPrice">,
): boolean => q.status === "ACCEPTED" && !q.paidAt && (quotedPrice(q) ?? 0) > 0;
