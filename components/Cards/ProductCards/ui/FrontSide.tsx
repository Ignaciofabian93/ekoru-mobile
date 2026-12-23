import { ProductConditionBadge, ProductInfoBadge } from "@/components/Primitives/Badge/ProductBadge";
import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors } from "@/design/tokens";
import { resolveImageUrl } from "@/features/profile/utils/resolveImage";
import type { ProductCondition } from "@/types/enums";
import { formatPrice } from "@/utils/formatPrice";
import { ArrowRight, Clock, ImageOff, Star } from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { NAMESPACE } from "../i18n";
import { FlipButton, LikeButton } from "./CardButtons";

export type CardType = "marketplace" | "store" | "service";

export interface FrontSideProps {
  cardType: CardType;
  name: string;
  image?: string | null;
  price?: number | null;
  offerPrice?: number;
  discount?: number;
  rating?: number | null;
  reviews?: number | null;
  location?: string | null;
  condition?: ProductCondition | null;
  isExchangeable?: boolean | null;
  isSoldOut?: boolean;
  lowStock?: number;
  duration?: string | null;
  category?: string | null;
  onPress: () => void;
  onFlip: () => void;
  isLiked?: boolean | null;
  onLike?: () => void;
}

const Tags = ({ isExchangeable, lowStock, duration, category, condition }: Partial<FrontSideProps>) => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View style={styles.tags}>
      {isExchangeable ? <ProductInfoBadge type="EXCHANGEABLE" label={t("badges.acceptsExchange")} /> : null}
      {lowStock ? (
        <ProductInfoBadge type="LOW_STOCK" label={t("stock.lowStock", { value: String(lowStock) })} />
      ) : null}
      {duration ? <ProductInfoBadge type="DURATION" icon={Clock} label={duration} /> : null}
      {category ? <ProductInfoBadge type="CATEGORY" label={category} /> : null}
      {condition ? <ProductConditionBadge condition={condition} label={t(`condition.${condition}`)} /> : null}
    </View>
  );
};

const DiscountOrSoldOutBadge = ({ discount, isSoldOut }: { discount?: number; isSoldOut?: boolean }) => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View style={styles.badges}>
      {discount ? (
        <ProductInfoBadge type="OFFER" label={t("badges.discount", { value: String(discount) })} />
      ) : null}
      {isSoldOut ? <ProductInfoBadge type="SOLD_OUT" label={t("badges.soldOut")} /> : null}
    </View>
  );
};

const FrontSideHeader = (props: FrontSideProps) => {
  const { t } = useTranslation(NAMESPACE);
  const {
    cardType,
    image,
    isLiked,
    onLike,
    onFlip,
    isSoldOut,
    lowStock,
    duration,
    category,
    condition,
    isExchangeable,
    discount,
  } = props;
  const [imageError, setImageError] = useState(false);
  const cover = resolveImageUrl(image);
  const hasTags = Boolean(condition || isExchangeable || lowStock || duration || category);
  return (
    <View style={styles.mediaWrap}>
      <View style={styles.media}>
        {/* Images */}
        {cover && !imageError ? (
          <Image
            source={{ uri: cover }}
            style={[styles.image, isSoldOut && styles.imageSoldOut]}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <ImageOff size={36} strokeWidth={1.5} color={colors.foregroundTertiary} />
          </View>
        )}

        {/* Tags */}
        {hasTags ? (
          <Tags
            isExchangeable={isExchangeable}
            lowStock={lowStock}
            duration={duration}
            category={category}
            condition={condition}
          />
        ) : null}

        {/* Discount or Sold Out Badge */}
        {discount || isSoldOut ? <DiscountOrSoldOutBadge discount={discount} isSoldOut={isSoldOut} /> : null}

        {/* Action Buttons */}
        <View style={styles.buttons}>
          {onLike ? (
            <LikeButton isLiked={Boolean(isLiked)} onPress={onLike} label={t("actions.like")} />
          ) : null}
          <FlipButton
            onPress={onFlip}
            label={t(cardType === "service" ? "actions.showDetails" : "actions.showImpact")}
          />
        </View>
      </View>
    </View>
  );
};

const FrontSideBody = ({ name, price, offerPrice, rating, reviews, cardType }: FrontSideProps) => {
  const shownPrice = offerPrice ?? price;
  const { t } = useTranslation(NAMESPACE);
  return (
    <View style={styles.body}>
      <View style={styles.priceRow}>
        {shownPrice ? (
          <View style={styles.price}>
            {cardType === "service" ? (
              <Text size="xs" weight="bold" color="tertiary">
                {t("price.from")}
              </Text>
            ) : null}
            <Text size="lg" weight="bold" color="primary" numberOfLines={1}>
              {formatPrice(shownPrice)}
            </Text>
            {offerPrice !== undefined && price ? (
              <Text size="xs" color="tertiary" style={styles.was} numberOfLines={1}>
                {formatPrice(price)}
              </Text>
            ) : null}
          </View>
        ) : null}

        {rating ? (
          <View
            style={styles.rating}
            accessible
            accessibilityLabel={t("rating.label", { value: rating.toFixed(1) })}
          >
            <Star size={12} strokeWidth={1.5} color="#fbbf24" fill="#fbbf24" />
            <Text size="xs" weight="bold">
              {rating.toFixed(1)}
            </Text>
            {reviews ? (
              <Text size="xs" color="tertiary">
                {t("rating.reviews", { value: String(reviews) })}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      <Text size="sm" weight="semibold" numberOfLines={2} style={styles.name}>
        {name}
      </Text>
    </View>
  );
};

const FrontSideFooter = () => {
  const { t } = useTranslation(NAMESPACE);
  return (
    <View style={styles.footer}>
      <Text size="sm" weight="bold" style={styles.browse} numberOfLines={1}>
        {t("cta.BROWSE")}
      </Text>
      <ArrowRight size={15} strokeWidth={2.25} color={colors.primaryActive} />
    </View>
  );
};

export default function FrontSide(props: FrontSideProps) {
  const { name, onPress } = props;

  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={name}>
      <FrontSideHeader {...props} />
      <FrontSideBody {...props} />
      <FrontSideFooter />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mediaWrap: {
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  media: {
    aspectRatio: 1,
    borderRadius: borderRadius.xl,
    overflow: "hidden",
    backgroundColor: colors.backgroundTertiary,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageSoldOut: {
    opacity: 0.45,
  },
  imageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tags: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 8,
    gap: 4,
    alignItems: "flex-start",
  },
  badges: {
    position: "absolute",
    top: 8,
    left: 8,
    gap: 4,
    alignItems: "flex-start",
  },
  buttons: {
    position: "absolute",
    top: 8,
    right: 8,
    gap: 6,
    alignItems: "center",
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 4,
  },
  priceRow: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  price: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  was: {
    textDecorationLine: "line-through",
    flexShrink: 1,
  },
  rating: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  name: {
    lineHeight: 17,
    minHeight: 34,
  },
  footer: {
    marginHorizontal: 12,
    minHeight: 40,
    paddingVertical: 4,
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorderSoft,
  },
  browse: {
    color: colors.primaryActive,
    flexShrink: 1,
  },
});
