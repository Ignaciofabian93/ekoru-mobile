import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { Text } from "@/components/Primitives/Text/Text";
import { animation, borderRadius, colors, gradients } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";

const BUTTON_SIZE = 48;
const RING_WIDTH = 4;
const ICON_SIZE = 26;

const RAISE = BUTTON_SIZE + RING_WIDTH * 2 - 26;

interface PublishTabButtonProps {
  label: string;
  accessibilityLabel: string;
  isFocused: boolean;
  icon?: (props: { focused: boolean; color: string; size: number }) => React.ReactNode;
  onPress: () => void;
  onLongPress: () => void;
}

/** The tab bar's main call to action: a raised button in the middle that invites people to publish. */
export default function PublishTabButton({
  label,
  accessibilityLabel,
  isFocused,
  icon,
  onPress,
  onLongPress,
}: PublishTabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      <View style={[styles.ring, isFocused && styles.ringFocused]}>
        <View style={styles.button}>
          <LinearGradient
            colors={gradients.primaryButton}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          />
          {icon?.({ focused: isFocused, color: colors.onPrimary, size: ICON_SIZE })}
        </View>
      </View>
      <Text size="xs" weight="bold" numberOfLines={1} style={isFocused ? styles.labelFocused : styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The slot itself reaches above the bar, so the whole button takes touches.
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: -RAISE,
    paddingBottom: 2,
    paddingHorizontal: 2,
  },
  pressed: {
    transform: [{ scale: animation.pressScale }],
  },
  // Same white as the bar, so the button looks set into its top edge.
  ring: {
    padding: RING_WIDTH,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
  },
  ringFocused: {
    backgroundColor: colors.navbar,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    // Android needs a background to cast the shadow.
    backgroundColor: colors.primary,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadius.full,
  },
  label: {
    marginTop: 2,
    color: colors.primaryActive,
  },
  labelFocused: {
    marginTop: 2,
    color: colors.primaryDark,
  },
});
