import { colors, iconSize, type GradientStops } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

/** Behind the white text of a carousel slide or a cover: a gradient, soft circles and a dark foot. */
export default function HeroBackdrop({ gradient }: { gradient: GradientStops }) {
  return (
    <>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="absolute inset-0"
      />
      <View className="absolute -top-25 -right-20 size-75 rounded-full bg-white/7" />
      <View className="absolute -bottom-17.5 -left-17.5 size-55 rounded-full bg-white/7" />
      <View className="absolute top-[28%] right-[22%] size-25 rounded-full bg-white/4" />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.52)"]}
        className="absolute inset-x-0 bottom-0 h-[65%]"
        pointerEvents="none"
      />
    </>
  );
}

/** The icon of a slide or a cover, in its frame. */
export const HeroIcon = ({ icon: Icon }: { icon: LucideIcon }) => (
  <View className="flex size-9.5 items-center justify-center rounded-lg border border-white/25 bg-white/18">
    <Icon size={iconSize.md} color={colors.white} strokeWidth={1.5} />
  </View>
);
