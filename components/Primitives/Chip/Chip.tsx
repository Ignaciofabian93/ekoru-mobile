import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { chipIconSize, chipSizeClass, type ChipSize } from "@/design/chip";
import { colors, type Tone } from "@/design/tokens";
import { cn } from "@/utils/cn";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

interface ChipProps {
  label: string;
  /** Wears the soft gradient; off, it is outlined. */
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  tone?: Tone;
  size?: ChipSize;
  /** `radio` when only one of the group can be selected. */
  role?: "button" | "link" | "radio" | "checkbox";
  accessibilityLabel?: string;
  className?: string;
}

export default function Chip({
  label,
  selected = false,
  onPress,
  icon: Icon,
  tone,
  size = "md",
  role = "button",
  accessibilityLabel,
  className,
}: ChipProps) {
  const isOption = role === "radio" || role === "checkbox";
  const chipClass = cn(
    "flex flex-row items-center justify-center gap-1.5 rounded-full",
    chipSizeClass[size],
    className,
  );
  const content = (
    <>
      {Icon ? (
        <Icon size={chipIconSize[size]} strokeWidth={2} color={selected ? colors.white : colors.foreground} />
      ) : null}
      <Text
        size={size === "sm" ? "xs" : "sm"}
        weight="semibold"
        color={selected ? "white" : "default"}
        numberOfLines={1}
        className="shrink"
      >
        {label}
      </Text>
    </>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      hitSlop={4}
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={isOption ? { checked: selected } : undefined}
      className="active:opacity-80"
    >
      {selected ? (
        <SoftGradient tone={tone} className={chipClass}>
          {content}
        </SoftGradient>
      ) : (
        <View className={cn(chipClass, "border border-border-strong bg-surface")}>{content}</View>
      )}
    </Pressable>
  );
}
