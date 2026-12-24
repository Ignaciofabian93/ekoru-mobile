import { Text } from "@/components/Primitives/Text/Text";
import { LARGE_TEXT } from "@/design/text";
import { colors, gradients } from "@/design/tokens";
import clsx from "clsx";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, View } from "react-native";
import type { TabButtonProps } from "./TabButton";

const ICON_SIZE = 26;

/** The raised button in the middle of the bar that invites people to publish. */
export default function PublishTabButton({
  label,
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
      className="-mt-7.5 flex flex-1 flex-col items-center justify-end px-0.5 pb-0.5 active:scale-95"
    >
      <View className={clsx("rounded-full p-1", isFocused ? "bg-surface-active" : "bg-surface")}>
        <View className="flex size-12 items-center justify-center rounded-full bg-primary shadow-lg">
          <LinearGradient
            colors={gradients.primaryButton}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            className="absolute inset-0 rounded-full"
          />
          {icon?.({ focused: isFocused, color: colors.onPrimary, size: ICON_SIZE })}
        </View>
      </View>
      <Text
        size="xs"
        weight="bold"
        numberOfLines={1}
        maxFontSizeMultiplier={LARGE_TEXT}
        className={clsx("mt-0.5", isFocused ? "text-primary-dark" : "text-primary-active")}
      >
        {label}
      </Text>
    </Pressable>
  );
}
