import { useToggleFavorite } from "@/hooks/useToggleFavorite";
import { useIsAuthenticated } from "@/store/useAuthStore";
import type { StoreProductMaterialComposition } from "@/types/product";
import type { Seller } from "@/types/user";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import type { StyleProp, ViewStyle } from "react-native";
import BackSide from "./BackSide";
import CardWrapper from "./CardWrapper";
import FrontSide from "./FrontSide";
import { NAMESPACE } from "./i18n";

/** The fields a store product card reads — satisfied by the stores list types. */
export interface StoreProductCardProduct {
  id: number | string;
  name: string;
  price: number;
  hasOffer?: boolean | null;
  offerPrice?: number | null;
  images?: string[] | null;
  averageRating?: number | null;
  reviewsNumber?: number | null;
  stock?: number | null;
  isLowStock?: boolean | null;
  isLiked?: boolean | null;
  materials?: StoreProductMaterialComposition[] | null;
  seller?: Seller | null;
}

interface StoreProductCardProps {
  product: StoreProductCardProduct;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** A store's product — the web app's `ProductCard`. Fills its slot's width. */
export default function StoreProductCard({ product, onPress = () => {}, style }: StoreProductCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const isAuthenticated = useIsAuthenticated();
  const { t } = useTranslation(NAMESPACE);
  const { toggleFavorite } = useToggleFavorite(t("errors.like"));
  const flip = () => setIsFlipped((v) => !v);

  const { id, name, images, price, hasOffer, offerPrice, averageRating, reviewsNumber, isLowStock, isLiked } =
    product;
  const stock = product.stock ?? 0;
  const isSoldOut = product.stock != null && stock <= 0;
  const salePrice =
    hasOffer && typeof offerPrice === "number" && offerPrice < price ? offerPrice : undefined;

  return (
    <CardWrapper
      style={style}
      isFlipped={isFlipped}
      front={
        <FrontSide
          cardType="store"
          name={name}
          image={images?.[0]}
          price={price}
          offerPrice={salePrice}
          discount={salePrice !== undefined ? Math.round(((price - salePrice) / price) * 100) : undefined}
          rating={averageRating}
          reviews={reviewsNumber}
          location={product.seller?.county?.county}
          isSoldOut={isSoldOut}
          lowStock={isLowStock && !isSoldOut ? stock : undefined}
          onPress={onPress}
          onFlip={flip}
          isLiked={isLiked}
          onLike={isAuthenticated ? () => toggleFavorite(id, Boolean(isLiked), "store") : undefined}
        />
      }
      back={
        <BackSide
          cardType="store"
          name={name}
          materials={product.materials}
          seller={product.seller}
          onFlip={flip}
        />
      }
    />
  );
}
