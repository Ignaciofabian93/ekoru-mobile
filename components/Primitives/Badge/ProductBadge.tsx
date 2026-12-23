import { Text } from "@/components/Primitives/Text/Text";
import { borderRadius, colors, conditionTone, infoBadgeTone, shadows } from "@/design/tokens";
import type { ProductCondition } from "@/types/enums";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import React from "react";
import { StyleSheet } from "react-native";

export type ProductInfoType = keyof typeof infoBadgeTone;

/** `#rrggbb` → `rgba(r,g,b,a)`, for the badge's fade-to-60% stop. */
function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/**
 * The badges' sheen — `tone` fading to 60% at ~120° (the web badges'
 * `bg-linear-120`). Spread onto a `LinearGradient`; the card's flip button
 * wears it too.
 */
export function toneGradient(tone: string) {
  return {
    colors: [tone, withAlpha(tone, 0.6)] as const,
    start: { x: 0, y: 0.2 },
    end: { x: 1, y: 0.8 },
  };
}

function BadgeShell({ tone, label, icon: Icon }: { tone: string; label: string; icon?: LucideIcon }) {
  return (
    <LinearGradient {...toneGradient(tone)} style={[styles.badge, { borderColor: tone }]}>
      {Icon ? <Icon size={11} strokeWidth={2.5} color={colors.white} /> : null}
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

/**
 * Listing status (web `ProductInfoBadge`) — exchangeable, on offer, sold out —
 * plus the card's photo labels: low stock, a service's duration, its category.
 */
export function ProductInfoBadge({
  type,
  label,
  icon,
}: {
  type: ProductInfoType;
  label: string;
  icon?: LucideIcon;
}) {
  return <BadgeShell tone={infoBadgeTone[type]} label={label} icon={icon} />;
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    height: 20,
    paddingHorizontal: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    overflow: "hidden",
    ...shadows.sm,
  },
  label: {
    flexShrink: 1,
    fontSize: 11,
    lineHeight: 13,
  },
});
