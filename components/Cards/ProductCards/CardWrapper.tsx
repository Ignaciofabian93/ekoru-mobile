import React, { useEffect, useState } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { cardStyles } from "./styles";

interface CardWrapperProps {
  isFlipped: boolean;
  front: React.ReactNode;
  back: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const FLIP = { duration: 500, easing: Easing.out(Easing.cubic) };

/**
 * The two-faced product card — the web app's `CardWrapper`: the front sizes the
 * card, the back lies over it, and flipping turns the card on its Y axis. Each
 * face also fades out past 90° so a platform that ignores `backfaceVisibility`
 * never shows a mirrored face.
 */
export default function CardWrapper({ isFlipped, front, back, style }: CardWrapperProps) {
  const rotation = useSharedValue(isFlipped ? 180 : 0);
  // The back face mounts on the first flip and stays for the flip back.
  const [hasFlipped, setHasFlipped] = useState(isFlipped);
  if (isFlipped && !hasFlipped) setHasFlipped(true);

  useEffect(() => {
    rotation.value = withTiming(isFlipped ? 180 : 0, FLIP);
  }, [isFlipped, rotation]);

  const frontStyle = useAnimatedStyle(() => ({
    opacity: rotation.value < 90 ? 1 : 0,
    transform: [{ perspective: 1200 }, { rotateY: `${rotation.value}deg` }],
  }));

  const backStyle = useAnimatedStyle(() => ({
    opacity: rotation.value >= 90 ? 1 : 0,
    transform: [{ perspective: 1200 }, { rotateY: `${rotation.value + 180}deg` }],
  }));

  return (
    <View style={[styles.scene, style]}>
      <Animated.View
        style={[cardStyles.face, frontStyle]}
        pointerEvents={isFlipped ? "none" : "auto"}
        accessibilityElementsHidden={isFlipped}
        importantForAccessibility={isFlipped ? "no-hide-descendants" : "auto"}
      >
        <View style={cardStyles.clip}>{front}</View>
      </Animated.View>

      <Animated.View
        style={[cardStyles.face, styles.back, backStyle]}
        pointerEvents={isFlipped ? "auto" : "none"}
        accessibilityElementsHidden={!isFlipped}
        importantForAccessibility={isFlipped ? "auto" : "no-hide-descendants"}
      >
        <View style={[cardStyles.clip, cardStyles.fill]}>{hasFlipped ? back : null}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    width: "100%",
  },
  back: {
    ...StyleSheet.absoluteFillObject,
  },
});
