export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  /** Its author paid for the product or completed the booking. */
  isVerifiedPurchase: boolean | null;
  createdAt: string;
  authorId: string;
}
