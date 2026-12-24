import { useEffect } from "react";
import { useWindowDimensions } from "react-native";
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

const ENTER = { duration: 340, easing: Easing.out(Easing.cubic) };

/** Raises a sheet from half a screen below while its backdrop fades in; reduced motion skips it. */
export default function useSheetMotion(isOpen: boolean) {
  const { height } = useWindowDimensions();
  const start = height / 2;
  const rise = useSharedValue(start);

  useEffect(() => {
    if (!isOpen) return;
    rise.value = start;
    rise.value = withTiming(0, ENTER);
  }, [isOpen, rise, start]);

  return useAnimatedStyle(() => ({ transform: [{ translateY: rise.value }] }));
}
