import type { StoreProductDetail } from "@/features/stores/hooks/useStoreProduct";
import useRequireAuth from "@/hooks/useRequireAuth";
import { showError, showInfo, showSuccess } from "@/lib/toast";
import { useCurrentSellerId } from "@/store/useAuthStore";
import useCartStore from "@/store/useCartStore";
import { getSellerName } from "@/utils/seller";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import { unitPriceOf } from "../utils/price";

/** Puts a store's product in the cart: signed in, never one's own and up to its stock. Tells whether it did. */
export default function useAddToCart() {
  const { t } = useTranslation(NAMESPACE);
  const { isAuthed, requireAuth } = useRequireAuth();
  const myId = useCurrentSellerId();
  const addItem = useCartStore((s) => s.addItem);

  return (product: StoreProductDetail, quantity: number): boolean => {
    const maxStock = product.stock ?? 0;
    if (maxStock <= 0) {
      showError({ title: t("toast.outOfStock") });
      return false;
    }
    if (!isAuthed) showInfo({ title: t("toast.loginRequired") });
    if (!requireAuth() || product.sellerId === myId) return false;

    addItem({
      productId: Number(product.id),
      name: product.name,
      image: product.images?.[0],
      unitPrice: unitPriceOf(product),
      currency: "CLP",
      sellerId: product.sellerId,
      sellerName: getSellerName(product.seller) || undefined,
      quantity,
      // The cart clamps to the stock, so asking for more is safe.
      maxStock,
    });
    showSuccess({ title: t("toast.added") });
    return true;
  };
}
