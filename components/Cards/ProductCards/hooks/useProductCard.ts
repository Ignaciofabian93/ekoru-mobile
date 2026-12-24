import { useState } from "react";
import { useTranslation } from "react-i18next";

import useToggleFavorite, { type FavoriteSource } from "@/hooks/useToggleFavorite";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { NAMESPACE } from "../i18n";

interface CardProduct {
  id: string | number;
  isLiked?: boolean | null;
}

/** What every product card does: turn over, and take likes from signed-in sellers. */
export default function useProductCard(product: CardProduct, source: FavoriteSource) {
  const { t } = useTranslation(NAMESPACE);
  const [isFlipped, setIsFlipped] = useState(false);
  const isAuthenticated = useIsAuthenticated();
  const toggleFavorite = useToggleFavorite(source, t("errors.like"));
  const isLiked = Boolean(product.isLiked);

  return {
    isFlipped,
    onFlip: () => setIsFlipped((flipped) => !flipped),
    isLiked,
    onLike: isAuthenticated ? () => void toggleFavorite(product.id, isLiked) : undefined,
  };
}
