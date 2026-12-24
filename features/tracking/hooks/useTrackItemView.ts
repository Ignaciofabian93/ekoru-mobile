import useAuthStore from "@/store/useAuthStore";
import type { ListingType } from "@/types/general";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { viewSourceFor } from "../navigation";
import { trackItemView } from "../track";

/** Counted since the app opened: going back and forth counts once. */
const counted = new Set<string>();

/** Counts one view of a listing once it has loaded, except its seller's own visits. */
export default function useTrackItemView({
  itemType,
  itemId,
  sellerId,
}: {
  itemType: ListingType;
  itemId?: number | string | null;
  sellerId?: string | null;
}): void {
  const path = usePathname();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const viewerId = useAuthStore((s) => s.seller?.id ?? null);

  useEffect(() => {
    const id = Number(itemId);
    if (!Number.isInteger(id) || id <= 0 || !isHydrated) return;
    if (sellerId && viewerId === sellerId) return;
    const key = `${itemType}:${id}`;
    if (counted.has(key)) return;
    counted.add(key);
    trackItemView({ itemType, itemId: id, source: viewSourceFor(path) });
  }, [itemType, itemId, sellerId, isHydrated, viewerId, path]);
}
