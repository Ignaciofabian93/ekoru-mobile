import { useMemo, useRef } from "react";
import { Animated } from "react-native";

/** Shrinks a pressable while it is held; spread `handlers` on it and `style` on its animated wrapper. */
export default function usePressScale(pressedScale = 0.96) {
  const scale = useRef(new Animated.Value(1)).current;

  return useMemo(() => {
    const springTo = (toValue: number) => () =>
      Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 4 }).start();

    return {
      style: { transform: [{ scale }] },
      handlers: { onPressIn: springTo(pressedScale), onPressOut: springTo(1) },
    };
  }, [scale, pressedScale]);
}
