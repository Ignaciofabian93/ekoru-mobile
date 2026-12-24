import { CARD_HEIGHT, CARD_WIDTH } from "@/components/Layout/settings";
import { useEffect, useState, type ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type AnimatedStyle,
} from "react-native-reanimated";
import { FLIP_DURATION } from "../constants/settings";

interface CardWrapperProps {
  isFlipped: boolean;
  front: ReactNode;
  back: ReactNode;
}

interface FaceProps {
  isShown: boolean;
  style: AnimatedStyle<ViewStyle>;
  children: ReactNode;
}

function Face({ isShown, style, children }: FaceProps) {
  return (
    <Animated.View
      className="absolute inset-0 rounded-2xl border border-slate-400/40 bg-surface shadow-md"
      style={[{ backfaceVisibility: "hidden" }, style]}
      pointerEvents={isShown ? "auto" : "none"}
      accessibilityElementsHidden={!isShown}
      importantForAccessibility={isShown ? "auto" : "no-hide-descendants"}
    >
      <View className="flex-1 overflow-hidden rounded-2xl">{children}</View>
    </Animated.View>
  );
}

/** The two faces of a card, in the size every card shares. */
export default function CardWrapper({ isFlipped, front, back }: CardWrapperProps) {
  const rotation = useSharedValue(isFlipped ? 180 : 0);
  const [hasFlipped, setHasFlipped] = useState(isFlipped);
  if (isFlipped && !hasFlipped) setHasFlipped(true);

  useEffect(() => {
    rotation.value = withTiming(isFlipped ? 180 : 0, {
      duration: FLIP_DURATION,
      easing: Easing.out(Easing.cubic),
    });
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
    <View style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}>
      <Face isShown={!isFlipped} style={frontStyle}>
        {front}
      </Face>
      <Face isShown={isFlipped} style={backStyle}>
        {hasFlipped ? back : null}
      </Face>
    </View>
  );
}
