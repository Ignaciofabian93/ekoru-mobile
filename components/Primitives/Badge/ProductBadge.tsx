import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, conditionTone, infoBadgeTone, shadows } from "@/design/tokens";
import type { ProductCondition } from "@/types/enums";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet } from "react-native";

export type ProductInfoType = keyof typeof infoBadgeTone;

/** `#rrggbb` → `rgba(r,g,b,a)`, for the badge's fade-to-60% stop. */
function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function BadgeShell({ tone, label }: { tone: string; label: string }) {
  return (
    <LinearGradient
      colors={[tone, withAlpha(tone, 0.6)]}
      // ~120° — the web badges' `bg-linear-120`
      start={{ x: 0, y: 0.2 }}
      end={{ x: 1, y: 0.8 }}
      style={[styles.badge, { borderColor: tone }]}
    >
      <Text size="xs" weight="semibold" color="white" style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </LinearGradient>
  );
}

/**
 * The listing's condition — the web app's `ProductConditionBadge`. A spectrum
 * walk from pristine (greens) through honestly used (blues) to worn (amber, red),
 * so the scale reads before the label does.
 */
export function ProductConditionBadge({
  condition,
  label,
}: {
  condition: ProductCondition;
  label: string;
}) {
  return <BadgeShell tone={conditionTone[condition] ?? conditionTone.GOOD} label={label} />;
}

/** Listing status — exchangeable, on offer, sold out (web `ProductInfoBadge`). */
export function ProductInfoBadge({ type, label }: { type: ProductInfoType; label: string }) {
  return <BadgeShell tone={infoBadgeTone[type]} label={label} />;
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    height: 20,
    paddingHorizontal: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    ...shadows.sm,
  },
  label: {
    fontSize: 11,
    lineHeight: 13,
  },
});
