import { colors } from "@/design/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { Heart, RotateCw } from "lucide-react-native";
import React from "react";
import { Pressable } from "@/components/Primitives/Pressable/Pressable";
import { cardStyles } from "./styles";

/** Turns the card over — cyan-to-lime gradient disc (web `buttonStyles.flip`). */
export function FlipButton({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [cardStyles.roundButton, pressed && { opacity: 0.85 }]}
    >
      <LinearGradient
        colors={[colors.secondaryDark, colors.primaryLight]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />
      <RotateCw size={15} strokeWidth={2.5} color={colors.onPrimary} />
    </Pressable>
  );
}

/** Favorite toggle — a white disc with a heart that fills red when liked. */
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
