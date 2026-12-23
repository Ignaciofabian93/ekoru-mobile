import { toneGradient } from "@/components/Primitives/Badge/ProductBadge";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { colors } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { Heart, RotateCw } from "lucide-react-native";
import React from "react";
import { StyleSheet } from "react-native";
import { cardStyles } from "../styles";

const flipSheen = toneGradient(colors.natureSageDark);

export function FlipButton({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [cardStyles.roundButton, styles.flip, pressed && { opacity: 0.85 }]}
    >
      <LinearGradient {...flipSheen} style={StyleSheet.absoluteFill} />
      <RotateCw size={15} strokeWidth={2.5} color={colors.onPrimary} />
    </Pressable>
  );
}

export function LikeButton({
  isLiked,
  onPress,
  label,
}: {
  isLiked: boolean;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isLiked }}
      style={({ pressed }) => [
        cardStyles.roundButton,
        { backgroundColor: colors.surface },
        pressed && { transform: [{ scale: 0.94 }] },
      ]}
    >
      <Heart
        size={17}
        strokeWidth={2}
        color={isLiked ? colors.danger : colors.foreground}
        fill={isLiked ? colors.danger : "transparent"}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flip: {
    borderWidth: 1,
    borderColor: colors.natureSageDark,
  },
});
