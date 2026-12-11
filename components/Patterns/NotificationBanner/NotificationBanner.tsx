import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { Info, type LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

export type NotificationBannerVariant = "neutral" | "info" | "warning";

interface NotificationBannerProps {
  /** Already-translated copy. */
  message: string;
  variant?: NotificationBannerVariant;
  /** Leading icon. Decorative: the message carries the meaning on its own. */
  icon?: LucideIcon;
}

// Mirrors the web app's `design/notification-banner.ts`.
const TONE: Record<
  NotificationBannerVariant,
  { gradient: readonly [string, string, ...string[]]; text: string }
> = {
  neutral: { gradient: [colors.primaryDark, colors.primaryDark], text: colors.onPrimary },
  info: {
    gradient: ["rgba(34,211,238,0.9)", "rgba(14,116,144,0.9)", "rgba(34,211,238,0.9)"],
    text: colors.white,
  },
  warning: { gradient: [colors.accent, colors.accent], text: colors.primaryDark },
};

/**
 * A single-line app-wide notice — the beta announcement above the header.
 * Thin and non-interactive, so it never competes with the header it sits on.
 */
export function NotificationBanner({
  message,
  variant = "neutral",
  icon: Icon = Info,
}: NotificationBannerProps) {
  const tone = TONE[variant];

  return (
    <LinearGradient
      colors={tone.gradient}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.banner}
      accessibilityRole="text"
      accessibilityLiveRegion="none"
    >
      <View style={styles.content}>
        <Icon size={14} color={tone.text} strokeWidth={2} />
        <Text size="xs" weight="medium" style={[styles.text, { color: tone.text }]} numberOfLines={2}>
          {message}
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: "100%",
    paddingHorizontal: 2,
    paddingVertical: 6,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 8,
  },
  text: {
    flexShrink: 1,
    textAlign: "center",
    lineHeight: 16,
  },
});

export default NotificationBanner;
