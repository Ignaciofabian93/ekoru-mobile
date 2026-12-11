import { borderRadius as radii, colors } from "@/design/tokens";
import React, { useEffect, useRef } from "react";
import { Animated, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";

interface SkeletonProps {
  width?: DimensionValue;
  /** `null` leaves the height to the style (e.g. an `aspectRatio`). */
  height?: DimensionValue | null;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * A pulsing placeholder block — the mobile counterpart of the web app's
 * `Primitives/Skeleton`. Used by card rails while their first page loads, so a
 * section keeps its shape instead of popping in.
 */
export function Skeleton({ width = "100%", height = 16, radius = radii.sm, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { width, height: height ?? undefined, borderRadius: radius, backgroundColor: colors.backgroundTertiary, opacity },
        style,
      ]}
    />
  );
}

export default Skeleton;
