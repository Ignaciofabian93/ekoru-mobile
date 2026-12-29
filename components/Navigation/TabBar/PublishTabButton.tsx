import { colors, gradients } from "@/design/tokens";
import clsx from "clsx";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, View } from "react-native";
import type { TabButtonProps } from "./TabButton";

const ICON_SIZE = 24;

/** The green button in the middle of the bar that invites people to publish. */
export default function PublishTabButton({
  accessibilityLabel,
  isFocused,
  icon,
  onPress,
  onLongPress,
}: TabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel}
      className="flex flex-1 items-center justify-center active:scale-95"
    >
      <View className={clsx("rounded-full p-1", isFocused ? "bg-surface/80" : "bg-transparent")}>
        <View className="flex size-11.5 items-center justify-center rounded-full bg-primary shadow-md">
          <LinearGradient
            colors={gradients.primaryButton}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            className="absolute inset-0 rounded-full"
          />
          {icon?.({ focused: isFocused, color: colors.onPrimary, size: ICON_SIZE })}
        </View>
      </View>
    </Pressable>
  );
}
