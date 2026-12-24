import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { headerGradients, type HeaderTone } from "@/design/gradient";
import { colors } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";

interface GradientHeaderProps {
  icon: LucideIcon;
  /** Small label next to the icon. */
  title: string;
  /** The heading itself. */
  subtitle: string;
  tone?: HeaderTone;
  children?: ReactNode;
}

/** The colored band a screen opens with. */
export default function GradientHeader({
  icon: Icon,
  title,
  subtitle,
  tone = "sage",
  children,
}: GradientHeaderProps) {
  return (
    <LinearGradient
      colors={headerGradients[tone]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="relative flex flex-col gap-2 overflow-hidden px-5 pt-6 pb-11"
    >
      <View className="absolute -top-15 -right-12.5 size-55 rounded-full bg-white/7" />
      <View className="absolute -bottom-7.5 -left-7.5 size-30 rounded-full bg-white/7" />

      <View className="flex flex-row items-center gap-2">
        <View className="flex size-9 items-center justify-center rounded-md bg-white/18">
          <Icon size={18} color={colors.white} strokeWidth={1.5} />
        </View>
        <Text weight="semibold" className="shrink text-white/75">
          {title}
        </Text>
      </View>

      <Title level="h1" size="h4" color="white">
        {subtitle}
      </Title>
      {children}
    </LinearGradient>
  );
}
