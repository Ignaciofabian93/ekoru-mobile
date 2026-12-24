import { colors } from "@/design/tokens";
import { cn } from "@/utils/cn";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

/** A pulsing placeholder; its size and radius come from `className`. */
export default function Skeleton({ className }: { className?: string }) {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const fade = (toValue: number) =>
      Animated.timing(opacity, { toValue, duration: 700, useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([fade(1), fade(0.55)]));
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  // The classes stay on the outer view: on the web, Animated.View ignores them
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn("h-4 w-full overflow-hidden rounded-sm", className)}
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.backgroundTertiary, opacity }]}
      />
    </View>
  );
}
