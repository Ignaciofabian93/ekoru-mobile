import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { Skeleton } from "@/components/Primitives/Skeleton/Skeleton";
import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, businessTone, colors } from "@/design/tokens";
import type { Seller } from "@/types/user";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react-native";
import React from "react";
import { Image, StyleSheet, View } from "react-native";
import useBusinessCard, { type BusinessCardType } from "./hooks/useBusinessCard";

export type { BusinessCardType };

export const BUSINESS_CARD_WIDTH = 240;

interface BusinessCardProps {
  cardType: BusinessCardType;
  business: Seller;
  count?: number;
  onPress: () => void;
}

const Header = ({
  cardType,
  business,
  count,
}: Pick<BusinessCardProps, "cardType" | "business" | "count">) => {
  const { initials, tag, coverUri, logoUri, onCoverError, onLogoError } = useBusinessCard({
    cardType,
    business,
    count,
  });
  const tone = businessTone[cardType];

  return (
    <View>
      <View style={styles.cover}>
        {coverUri ? (
          <Image
            source={{ uri: coverUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={onCoverError}
          />
        ) : (
          <>
            <LinearGradient
              colors={tone.cover}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.glow, styles.glowTop]} />
            <View style={[styles.glow, styles.glowBottom]} />
          </>
        )}
        {tag ? (
          <View style={styles.tag}>
            <Text size="xs" weight="medium" numberOfLines={1}>
              {tag}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.logoWrap}>
        <View style={styles.logo}>
          {logoUri ? (
            <Image source={{ uri: logoUri }} style={styles.logoImage} onError={onLogoError} />
          ) : (
            <View style={[styles.logoFallback, { backgroundColor: tone.logoBg }]}>
              <Text size="xl" weight="bold" style={{ color: tone.logoText }}>
                {initials}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const Body = ({ cardType, business, count }: Pick<BusinessCardProps, "cardType" | "business" | "count">) => {
  const { name, description, location, isVerified, verifiedLabel } = useBusinessCard({
    cardType,
    business,
    count,
  });
  return (
    <View>
      <View style={styles.nameRow}>
        <Text size="xl" weight="bold" numberOfLines={1} style={styles.shrink}>
          {name}
        </Text>
        {isVerified ? (
          <BadgeCheck
            size={18}
            strokeWidth={2.25}
            color={colors.secondaryDark}
            accessibilityLabel={verifiedLabel}
          />
        ) : null}
      </View>

      <Text size="sm" color="secondary" numberOfLines={2} style={styles.description}>
        {description}
      </Text>

      {location ? (
        <View style={styles.location}>
          <MapPin size={14} strokeWidth={2} color={colors.foregroundSecondary} />
          <Text size="sm" color="secondary" numberOfLines={1} style={styles.shrink}>
            {location}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const Footer = ({
  cardType,
  business,
  count,
}: Pick<BusinessCardProps, "cardType" | "business" | "count">) => {
  const { countLabel, ctaLabel } = useBusinessCard({ cardType, business, count });

  return (
    <View style={styles.footer}>
      <Text size="xs" color="secondary" numberOfLines={1} style={styles.shrink}>
        {countLabel ?? ""}
      </Text>
      <View style={styles.cta}>
        <Text size="sm" weight="bold" style={{ color: colors.primaryActive }}>
          {ctaLabel}
        </Text>
        <ArrowRight size={15} strokeWidth={2.25} color={colors.primaryActive} />
      </View>
    </View>
  );
};

/** A store or service provider. What it shows comes from `useBusinessCard`. */
export default function BusinessCard({ cardType, business, count, onPress }: BusinessCardProps) {
  const { name } = useBusinessCard({ cardType, business, count });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={name}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.clip}>
        <Header cardType={cardType} business={business} count={count} />

        {/* ── Body ────────────────────────────────────────────── */}
        <View style={styles.body}>
          <Body cardType={cardType} business={business} count={count} />
          <Footer cardType={cardType} business={business} count={count} />
        </View>
      </View>
    </Pressable>
  );
}

/** Placeholder in a business card's shape, shown while a rail loads. */
export function BusinessCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.clip}>
        <Skeleton height={null} radius={0} style={styles.cover} />
        <View style={styles.logoWrap}>
          <Skeleton width={80} height={80} radius={borderRadius.xl} style={styles.skeletonLogo} />
        </View>
        <View style={[styles.body, styles.skeletonBody]}>
          <Skeleton width="66%" height={24} />
          <Skeleton height={14} />
          <Skeleton width="50%" height={14} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: BUSINESS_CARD_WIDTH,
    borderRadius: borderRadius["2xl"],
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorderSoft,
    // web: shadow-sm shadow-slate-900/5
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  pressed: {
    opacity: 0.92,
  },
  clip: {
    borderRadius: borderRadius["2xl"] - 1,
    overflow: "hidden",
  },
  cover: {
    width: "100%",
    aspectRatio: 2,
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    borderRadius: borderRadius.full,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  glowTop: {
    width: 112,
    height: 112,
    top: -32,
    left: -24,
  },
  glowBottom: {
    width: 96,
    height: 96,
    right: -16,
    bottom: -40,
  },
  tag: {
    position: "absolute",
    top: 12,
    right: 12,
    maxWidth: "60%",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  logoWrap: {
    marginTop: -40,
    paddingHorizontal: 20,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.xl,
    borderWidth: 4,
    borderColor: colors.white,
    backgroundColor: colors.white,
    overflow: "hidden",
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoImage: {
    width: "100%",
    height: "100%",
    borderRadius: borderRadius.lg,
  },
  logoFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: borderRadius.lg,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  description: {
    marginTop: 6,
    minHeight: 36,
    lineHeight: 18,
  },
  location: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footer: {
    marginTop: 16,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorderSoft,
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  shrink: {
    flexShrink: 1,
  },
  skeletonLogo: {
    borderWidth: 4,
    borderColor: colors.white,
  },
  skeletonBody: {
    gap: 8,
  },
});
