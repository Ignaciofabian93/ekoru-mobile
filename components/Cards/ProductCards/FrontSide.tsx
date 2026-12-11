import { ProductConditionBadge, ProductInfoBadge } from "@/components/Primitives/Badge/ProductBadge";
import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors, labelTone } from "@/design/tokens";
import type { ProductCondition } from "@/types/enums";
import { formatPrice } from "@/utils/formatPrice";
import { resolveImageUrl } from "@/features/profile/utils/resolveImage";
import { ArrowRight, Clock, ImageOff, MapPin, Star, type LucideIcon } from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { FlipButton, LikeButton } from "./CardButtons";
import { NAMESPACE } from "./i18n";

export type CardType = "marketplace" | "store" | "service";

export interface FrontSideProps {
  cardType: CardType;
  name: string;
  image?: string | null;
  price?: number | null;
  /** Only when the item is on offer below `price`. */
  offerPrice?: number;
  discount?: number;
  rating?: number | null;
  reviews?: number | null;
  location?: string | null;
  condition?: ProductCondition | null;
  isExchangeable?: boolean | null;
  isSoldOut?: boolean;
  /** Units left, only while stock is low. */
  lowStock?: number;
  /** Duration label for services, already formatted. */
  duration?: string | null;
  category?: string | null;
  onPress: () => void;
  onFlip: () => void;
  /** Liked state + toggle; the like button only shows when `onLike` is given. */
  isLiked?: boolean | null;
  onLike?: () => void;
}

function Label({
  tone,
  icon: Icon,
  children,
}: {
  tone: keyof typeof labelTone;
  icon?: LucideIcon;
  children: string;
}) {
  const { bg, text } = labelTone[tone];
  return (
    <View style={[styles.label, { backgroundColor: bg }]}>
      {Icon && <Icon size={12} strokeWidth={2.25} color={text} />}
      <Text size="xs" weight="semibold" style={{ color: text }} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

/**
 * The face a product card shows first — the web app's `FrontSide`: an inset
 * square photo with the condition badge and the like / flip discs, then price,
 * name, place and labels, and a "see details" footer.
 */
export default function FrontSide(props: FrontSideProps) {
  const {
    cardType,
    name,
    image,
    price,
    offerPrice,
    discount,
    rating,
    reviews,
    location,
    condition,
    isExchangeable,
    isSoldOut,
    lowStock,
    duration,
    category,
    onPress,
    onFlip,
    isLiked,
    onLike,
  } = props;
  const { t } = useTranslation(NAMESPACE);
  const [imageError, setImageError] = useState(false);
  const cover = resolveImageUrl(image);
  const shownPrice = offerPrice ?? price;
  const hasLabels = Boolean(isExchangeable || lowStock || duration || category);

  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={name}>
      {/* ── Media ─────────────────────────────────────────────── */}
      <View style={styles.mediaWrap}>
        <View style={styles.media}>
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

          {condition ? (
            <View style={styles.condition}>
              <ProductConditionBadge condition={condition} label={t(`condition.${condition}`)} />
            </View>
          ) : null}

          {discount || isSoldOut ? (
            <View style={styles.badges}>
              {discount ? (
                <ProductInfoBadge type="OFFER" label={t("badges.discount", { value: String(discount) })} />
              ) : null}
              {isSoldOut ? <ProductInfoBadge type="SOLD_OUT" label={t("badges.soldOut")} /> : null}
            </View>
          ) : null}

          <View style={styles.buttons}>
            {onLike ? <LikeButton isLiked={Boolean(isLiked)} onPress={onLike} label={t("actions.like")} /> : null}
            <FlipButton
              onPress={onFlip}
              label={t(cardType === "service" ? "actions.showDetails" : "actions.showImpact")}
            />
          </View>
        </View>
      </View>

      {/* ── Body ──────────────────────────────────────────────── */}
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

        {location ? (
          <View style={styles.location}>
            <MapPin size={13} strokeWidth={2} color={colors.foregroundSecondary} />
            <Text size="xs" color="secondary" numberOfLines={1} style={styles.shrink}>
              {location}
            </Text>
          </View>
        ) : null}

        {hasLabels ? (
          <View style={styles.labels}>
            {isExchangeable ? <Label tone="success">{t("badges.acceptsExchange")}</Label> : null}
            {lowStock ? <Label tone="warning">{t("stock.lowStock", { value: String(lowStock) })}</Label> : null}
            {duration ? (
              <Label tone="neutral" icon={Clock}>
                {duration}
              </Label>
            ) : null}
            {category ? <Label tone="neutral">{category}</Label> : null}
          </View>
        ) : null}
      </View>

      {/* ── Footer ────────────────────────────────────────────── */}
      <View style={styles.footer}>
        <Text size="sm" weight="bold" style={styles.browse} numberOfLines={1}>
          {t("cta.BROWSE")}
        </Text>
        <ArrowRight size={15} strokeWidth={2.25} color={colors.primaryActive} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mediaWrap: {
    paddingHorizontal: 8,
    paddingTop: 8,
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
  condition: {
    position: "absolute",
    left: 8,
    bottom: 8,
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
  location: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  shrink: {
    flexShrink: 1,
  },
  labels: {
    marginTop: 2,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  label: {
    height: 24,
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    borderRadius: borderRadius.md - 4,
  },
  footer: {
    marginHorizontal: 12,
    minHeight: 40,
    paddingVertical: 4,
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
