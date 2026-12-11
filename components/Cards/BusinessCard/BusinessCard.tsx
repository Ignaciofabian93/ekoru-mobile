import { Skeleton } from "@/components/Primitives/Skeleton/Skeleton";
import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, businessTone, colors } from "@/design/tokens";
import { resolveImageUrl } from "@/features/profile/utils/resolveImage";
import type { BusinessProfile, Seller } from "@/types/user";
import { formatInitials } from "@/utils/impact";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, StyleSheet, View } from "react-native";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { NAMESPACE } from "./i18n";

export type BusinessCardType = "store" | "provider";

/** A business card's width in a rail (web `w-72`). */
export const BUSINESS_CARD_WIDTH = 288;

interface BusinessCardProps {
  cardType: BusinessCardType;
  business: Seller;
  /** Visible products / active services, when the source knows it. */
  count?: number;
  onPress: () => void;
}

function businessProfile(seller: Seller): BusinessProfile | undefined {
  return seller.profile?.__typename === "BusinessProfile" ? seller.profile : undefined;
}

/**
 * A store or service provider — the web app's `StoreCard` / `ServiceProviderCard`:
 * a cover strip (or a branded gradient), the logo tile overlapping it, name with
 * the verified check, a two-line description, the comuna, and a footer with the
 * catalogue count and the call to action.
 */
export default function BusinessCard({ cardType, business, count, onPress }: BusinessCardProps) {
  const { t } = useTranslation(NAMESPACE);
  const [coverError, setCoverError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const profile = businessProfile(business);
  const tone = businessTone[cardType];

  const cover = resolveImageUrl(profile?.coverImage);
  const logo = resolveImageUrl(profile?.logo);
  const displayName = profile?.businessName?.trim() || t("meta.noBusinessName");

  // The tag catalogue can grow ahead of the dictionary; `t` echoes unknown keys.
  const tagKey = profile?.tags?.[0] ? `businessTag.${profile.tags[0]}` : null;
  const tag = tagKey && t(tagKey) !== tagKey ? t(tagKey) : null;

  const countKind = cardType === "store" ? "products" : "services";
  const countLabel =
    typeof count === "number"
      ? t(`count.${countKind}${count === 1 ? "One" : "Other"}`, { value: String(count) })
      : null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={displayName}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.clip}>
        {/* ── Cover ───────────────────────────────────────────── */}
        <View style={styles.cover}>
          {cover && !coverError ? (
            <Image
              source={{ uri: cover }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
              onError={() => setCoverError(true)}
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

        {/* ── Logo ────────────────────────────────────────────── */}
        <View style={styles.logoWrap}>
          <View style={styles.logo}>
            {logo && !logoError ? (
              <Image source={{ uri: logo }} style={styles.logoImage} onError={() => setLogoError(true)} />
            ) : (
              <View style={[styles.logoFallback, { backgroundColor: tone.logoBg }]}>
                <Text size="xl" weight="bold" style={{ color: tone.logoText }}>
                  {formatInitials(displayName)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ── Body ────────────────────────────────────────────── */}
        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text size="xl" weight="bold" numberOfLines={1} style={styles.shrink}>
              {displayName}
            </Text>
            {business.isVerified ? (
              <BadgeCheck
                size={18}
                strokeWidth={2.25}
                color={colors.secondaryDark}
                accessibilityLabel={t("badges.verified")}
              />
            ) : null}
          </View>

          <Text size="sm" color="secondary" numberOfLines={2} style={styles.description}>
            {profile?.description?.trim() ?? ""}
          </Text>

          {business.county?.county ? (
            <View style={styles.location}>
              <MapPin size={14} strokeWidth={2} color={colors.foregroundSecondary} />
              <Text size="sm" color="secondary" numberOfLines={1} style={styles.shrink}>
                {business.county.county}
              </Text>
            </View>
          ) : null}

          <View style={styles.footer}>
            <Text size="xs" color="secondary" numberOfLines={1} style={styles.shrink}>
              {countLabel ?? ""}
            </Text>
            <View style={styles.cta}>
              <Text size="sm" weight="bold" style={{ color: colors.primaryActive }}>
                {t(`cta.${cardType}`)}
              </Text>
              <ArrowRight size={15} strokeWidth={2.25} color={colors.primaryActive} />
            </View>
          </View>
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
