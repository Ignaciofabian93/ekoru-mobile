import { useCurrentSellerId } from "@/store/useAuthStore";

/** True when the signed-in seller owns the listing: they can view it but not buy it. */
export default function useIsOwner(sellerId?: string | null): boolean {
  const currentSellerId = useCurrentSellerId();
  return Boolean(sellerId && currentSellerId === sellerId);
}
