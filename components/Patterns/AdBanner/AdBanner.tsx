import { Text } from "@/components/Primitives/Text/Text";
import { adBanner, type AdBannerVariant } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight } from "lucide-react-native";
import { Pressable, View } from "react-native";

interface AdBannerProps {
  title: string;
  description?: string;
  ctaText: string;
  onPress: () => void;
  variant?: AdBannerVariant;
}

export default function AdBanner({ title, description, ctaText, onPress, variant = "green" }: AdBannerProps) {
  const { gradient, diagonal, accent } = adBanner[variant];

  return (
    <View className="rounded-2xl bg-surface shadow-sm">
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: diagonal ? 0 : 0.5 }}
        end={{ x: 1, y: diagonal ? 1 : 0.5 }}
        className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-black/5 p-5"
      >
        <View className="absolute -top-14 -right-10 size-40 rounded-full bg-white/10" />
        <View className="absolute -bottom-16 -left-8 size-36 rounded-full bg-white/10" />

        <View className="flex flex-col gap-1">
          <Text weight="bold" color="white" align="center">
            {title}
          </Text>
          {description ? (
            <Text size="sm" color="white" align="center" className="leading-5 opacity-80">
              {description}
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={onPress}
          accessibilityRole="link"
          className="flex flex-row items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 shadow-sm active:opacity-85"
        >
          <Text size="sm" weight="bold" style={{ color: accent }}>
            {ctaText}
          </Text>
          <ArrowRight size={16} strokeWidth={2.5} color={accent} />
        </Pressable>
      </LinearGradient>
    </View>
  );
}
