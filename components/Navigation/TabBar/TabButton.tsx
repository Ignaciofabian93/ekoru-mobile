import CountBadge from "@/components/Primitives/Badge/CountBadge";
import { Text } from "@/components/Primitives/Text/Text";
import { LARGE_TEXT } from "@/design/text";
import { colors } from "@/design/tokens";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

const ICON_SIZE = 24;

export interface TabButtonProps {
  label: string;
  accessibilityLabel: string;
  isFocused: boolean;
  icon?: (props: { focused: boolean; color: string; size: number }) => ReactNode;
  onPress: () => void;
  onLongPress: () => void;
}

export default function TabButton({
  label,
  accessibilityLabel,
  isFocused,
  icon,
  onPress,
  onLongPress,
  badge,
}: TabButtonProps & { badge?: string | number }) {
  const color = isFocused ? colors.secondaryDark : colors.foregroundSecondary;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel}
      className="flex flex-1 flex-col items-center justify-center p-0.5"
    >
      <View>
        {icon?.({ focused: isFocused, color, size: ICON_SIZE })}
        {badge !== undefined ? <CountBadge count={badge} className="-top-1.5 left-3.5" /> : null}
      </View>
      <Text
        size="xs"
        weight={isFocused ? "bold" : "medium"}
        numberOfLines={1}
        maxFontSizeMultiplier={LARGE_TEXT}
        className="mt-0.5"
        style={{ color }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
