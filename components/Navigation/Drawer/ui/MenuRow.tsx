import Badge from "@/components/Primitives/Badge/Badge";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import clsx from "clsx";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

interface MenuRowProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Things waiting there, e.g. unread messages. */
  count?: number;
  /** Takes the chevron's place. */
  trailing?: ReactNode;
}

/** A first-level link: a bare icon and its label. */
export default function MenuRow({
  icon: Icon,
  label,
  onPress,
  disabled = false,
  count,
  trailing,
}: MenuRowProps) {
  return (
    <View className="flex flex-row items-center border-b border-border-strong">
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="link"
        accessibilityState={{ disabled }}
        className={clsx(
          "flex flex-1 flex-row items-center gap-3 p-3.5",
          disabled ? "opacity-50" : "active:opacity-70",
        )}
      >
        <View className="flex w-6 items-center">
          <Icon size={20} strokeWidth={1.75} color={colors.foregroundSecondary} />
        </View>
        <Text size="sm" weight="medium" className="flex-1">
          {label}
        </Text>
        {count ? <Badge label={String(count)} tone="rose" className="self-center" /> : null}
        {trailing ? null : <ChevronRight size={16} strokeWidth={2} color={colors.primary} />}
      </Pressable>
      {trailing ? <View className="pr-3.5">{trailing}</View> : null}
    </View>
  );
}
