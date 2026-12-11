import React, { forwardRef, useCallback, useState } from "react";
import {
  type GestureResponderEvent,
  Pressable as RNPressable,
  type PressableProps,
  type View,
} from "react-native";

/**
 * Drop-in for React Native's `Pressable` that makes `style={({ pressed }) => …}`
 * work on device.
 *
 * NativeWind's runtime (react-native-css-interop) wraps every RN `Pressable` and
 * reads `style` as plain style data, so a style *callback* is silently dropped —
 * the element renders unstyled. Jest skips that wrapper, so tests can't catch it.
 * This tracks `pressed` itself and hands `Pressable` an already-resolved style.
 */
export const Pressable = forwardRef<View, PressableProps>(function Pressable(
  { style, onPressIn, onPressOut, ...rest },
  ref,
) {
  const [pressed, setPressed] = useState(false);

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      setPressed(true);
      onPressIn?.(event);
    },
    [onPressIn],
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      setPressed(false);
      onPressOut?.(event);
    },
    [onPressOut],
  );

  return (
    <RNPressable
      ref={ref}
      {...rest}
      style={typeof style === "function" ? style({ pressed, hovered: false }) : style}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    />
  );
});

export default Pressable;
