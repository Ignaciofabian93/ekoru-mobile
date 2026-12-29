import CountBadge from "@/components/Primitives/Badge/CountBadge";
import { colors } from "@/design/tokens";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

const ICON_SIZE = 24;

export interface TabButtonProps {
  accessibilityLabel: string;
  isFocused: boolean;
  icon?: (props: { focused: boolean; color: string; size: number }) => ReactNode;
  onPress: () => void;
  onLongPress: () => void;
}

interface HighlightedTabProps extends TabButtonProps {
  badge?: string | number;
  /** Where this tab starts in the bar, and where the highlight is at each moment. */
  x: number;
  highlightX: SharedValue<number>;
}

export default function TabButton({
  accessibilityLabel,
  isFocused,
  icon,
  onPress,
  onLongPress,
  badge,
  x,
  highlightX,
}: HighlightedTabProps) {
  // A white copy covers the dark icon only while the highlight is under it.
  const whiteStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - Math.abs(highlightX.value - x) / ICON_SIZE),
  }));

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
        {icon?.({ focused: isFocused, color: colors.foreground, size: ICON_SIZE })}
        <Animated.View className="absolute inset-0" style={whiteStyle}>
          {icon?.({ focused: isFocused, color: colors.white, size: ICON_SIZE })}
        </Animated.View>
        {badge !== undefined ? (
          <CountBadge count={badge} className="-top-1.5 left-3.5 border border-white" />
        ) : null}
      </View>
    </Pressable>
  );
}
