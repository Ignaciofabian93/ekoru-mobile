import type { SellerLike } from "@/types/user";

export type P2PStatus =
  | "PROPOSED"
  | "ACCEPTED"
  | "COMPLETED"
  | "DISPUTED"
  | "EXPIRED"
  | "CANCELLED"
  | "DECLINED";

export interface DealProduct {
  id: number;
  name: string;
  images?: string[] | null;
  price: number;
}

export interface Deal {
  id: number;
  type: "SALE" | "EXCHANGE";
  status: P2PStatus;
  /** What the buyer wrote when they proposed it. */
  message?: string | null;
  compensationAmount: number;
  compensationPayerId?: string | null;
  /** Set once the party owed the cash confirms they got it. */
  compensationSettledAt?: string | null;
  confirmationDeadline?: string | null;
  buyerConfirmedAt?: string | null;
  sellerConfirmedAt?: string | null;
  disputeReason?: string | null;
  cancelReason?: string | null;
  /** What the viewer earned, once it is completed. */
  myPoints?: number | null;
  product?: DealProduct | null;
  requestedProduct?: DealProduct | null;
  offeredProduct?: DealProduct | null;
  buyer?: SellerLike;
  seller?: SellerLike;
}

/** The side of the deal the viewer is on. */
export type DealPerspective = "buyer" | "seller";
