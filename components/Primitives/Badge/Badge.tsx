import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { badgeIconSize, badgeSizeClass, type BadgeSize } from "@/design/badge";
import { colors, type Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import type { LucideIcon } from "lucide-react-native";

export interface BadgeProps {
  label: string;
  tone?: Tone;
  size?: BadgeSize;
  icon?: LucideIcon;
  className?: string;
}

export default function Badge({ label, tone, size = "small", icon: Icon, className }: BadgeProps) {
  return (
    <SoftGradient
      tone={tone}
      className={cn(
        "flex max-w-full flex-row items-center justify-center self-start rounded-full shadow-sm",
        badgeSizeClass[size],
        className,
      )}
    >
      {Icon ? <Icon size={badgeIconSize[size]} strokeWidth={2.5} color={colors.white} /> : null}
      <Text
        size={size === "large" ? "sm" : "xs"}
        weight="semibold"
        color="white"
        numberOfLines={1}
        className="shrink leading-tight"
      >
        {label}
      </Text>
    </SoftGradient>
  );
}
