import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { Info, type LucideIcon } from "lucide-react-native";
import { View } from "react-native";

type NotificationBannerVariant = "neutral" | "info" | "warning";

interface NotificationBannerProps {
  message: string;
  variant?: NotificationBannerVariant;
  icon?: LucideIcon;
}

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

/** A one-line notice for the whole app, above the header. */
export default function NotificationBanner({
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
      className="w-full px-0.5 py-1.5"
      accessibilityRole="text"
      accessibilityLiveRegion="none"
    >
      <View className="flex flex-row items-center justify-center gap-2 px-2">
        <Icon size={14} color={tone.text} strokeWidth={2} />
        <Text
          size="xs"
          weight="medium"
          align="center"
          className="shrink leading-4"
          style={{ color: tone.text }}
          numberOfLines={2}
        >
          {message}
        </Text>
      </View>
    </LinearGradient>
  );
}
