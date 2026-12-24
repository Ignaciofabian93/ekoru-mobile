import type { InputState } from "@/design/input";
import { useState } from "react";
import type { TextInputProps } from "react-native";

type FocusHandlers = Pick<TextInputProps, "onFocus" | "onBlur">;

/** Tracks focus and says which frame a text field wears. */
export default function useFieldFocus({ onFocus, onBlur }: FocusHandlers, hasError: boolean) {
  const [focused, setFocused] = useState(false);
  const state: InputState = hasError ? "error" : focused ? "focused" : "idle";

  const handlers: Required<FocusHandlers> = {
    onFocus: (event) => {
      setFocused(true);
      onFocus?.(event);
    },
    onBlur: (event) => {
      setFocused(false);
      onBlur?.(event);
    },
  };

  return { state, handlers };
}
