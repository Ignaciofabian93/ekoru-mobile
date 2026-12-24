import { useScreenToTop } from "@/components/Layout";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

const DISTANCE = 24;

interface StepTransitionProps {
  /** Position in the form, from 0. */
  step: number;
  children: ReactNode;
}

/** Slides each step of a form in from the side it comes from, starting at the top of the screen. */
export default function StepTransition({ step, children }: StepTransitionProps) {
  const scrollToTop = useScreenToTop();
  const previous = useRef(step);
  const offset = useSharedValue(0);

  useLayoutEffect(() => {
    if (step === previous.current) return;
    scrollToTop();
    offset.value = step > previous.current ? DISTANCE : -DISTANCE;
    offset.value = withTiming(0, { duration: 260 });
    previous.current = step;
  }, [step, offset, scrollToTop]);

  const motion = useAnimatedStyle(() => ({
    opacity: 1 - Math.abs(offset.value) / DISTANCE,
    transform: [{ translateX: offset.value }],
  }));

  return (
    <Animated.View className="flex flex-col gap-5" style={motion}>
      {children}
    </Animated.View>
  );
}
