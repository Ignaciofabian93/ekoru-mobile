import type { Product } from "@/features/marketplace/types";
import { useToggleFavorite } from "@/hooks/useToggleFavorite";
import { useIsAuthenticated } from "@/store/useAuthStore";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import type { StyleProp, ViewStyle } from "react-native";
import BackSide from "./BackSide";
import CardWrapper from "./CardWrapper";
import FrontSide from "./FrontSide";
import { NAMESPACE } from "./i18n";

interface MarketplaceCardProps {
  product: Product;
  onPress?: () => void;
  /** Opens the full environmental-impact breakdown from the card's back. */
  onShowImpact?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** A second-hand listing — the web app's `MarketplaceCard`. Fills its slot's width. */
export default function MarketplaceCard({ product, onPress = () => {}, onShowImpact, style }: MarketplaceCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const isAuthenticated = useIsAuthenticated();
  const { t } = useTranslation(NAMESPACE);
  const { toggleFavorite } = useToggleFavorite(t("errors.like"));
  const flip = () => setIsFlipped((v) => !v);

  const { id, name, images, price, condition, isExchangeable, isLiked, seller, environmentalImpact } = product;

  return (
    <CardWrapper
      style={style}
      isFlipped={isFlipped}
      front={
        <FrontSide
          cardType="marketplace"
          name={name}
          image={images?.[0]}
          price={price}
          condition={condition}
          isExchangeable={isExchangeable}
          location={seller?.county?.county}
          onPress={onPress}
          onFlip={flip}
          isLiked={isLiked}
          onLike={isAuthenticated ? () => toggleFavorite(id, Boolean(isLiked), "marketplace") : undefined}
        />
      }
      back={
        <BackSide
          cardType="marketplace"
          name={name}
          impact={environmentalImpact}
          seller={seller}
          onFlip={flip}
          onShowImpact={onShowImpact}
        />
      }
    />
  );
}
