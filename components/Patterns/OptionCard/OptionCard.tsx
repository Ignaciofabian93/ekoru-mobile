import Badge from "@/components/Primitives/Badge/Badge";
import SoftGradient from "@/components/Primitives/Gradient/SoftGradient";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import clsx from "clsx";
import { Check, type LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

interface OptionCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  /** Takes the icon's place, e.g. a photo. */
  leading?: ReactNode;
  /** Takes the circle's place when it can't be chosen yet, e.g. "Coming soon". */
  badge?: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

/** One choice of a group; the chosen one wears the soft gradient. */
export default function OptionCard({
  title,
  description,
  icon: Icon,
  leading,
  badge,
  selected,
  onPress,
  disabled = false,
}: OptionCardProps) {
  const dimmed = disabled && "opacity-50";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      className={clsx(
        "flex flex-row items-center gap-3 overflow-hidden rounded-xl border bg-surface p-4",
        selected ? "border-transparent" : "border-border-strong",
        !disabled && "active:opacity-90",
      )}
    >
      {selected ? <SoftGradient className="absolute -inset-px rounded-xl" /> : null}
      <View className={clsx("flex flex-1 flex-row items-center gap-3", dimmed)}>
        {leading}
        {Icon ? <Icon size={22} strokeWidth={1.75} color={selected ? colors.white : colors.primary} /> : null}
        <View className="flex flex-1 flex-col gap-0.5">
          <Text weight="semibold" color={selected ? "white" : "default"}>
            {title}
          </Text>
          {description ? (
            <Text size="sm" color={selected ? "white" : "secondary"} className="leading-4.5">
              {description}
            </Text>
          ) : null}
        </View>
      </View>
      {badge ? (
        <Badge label={badge} className="self-center" />
      ) : (
        <View
          className={clsx(
            "flex size-5 items-center justify-center rounded-full border-2",
            selected ? "border-white" : "border-border-strong",
            dimmed,
          )}
        >
          {selected ? <Check size={12} strokeWidth={3} color={colors.white} /> : null}
        </View>
      )}
    </Pressable>
  );
}
