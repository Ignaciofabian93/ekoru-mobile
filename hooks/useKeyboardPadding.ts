import useKeyboardHeight from "@/hooks/useKeyboardHeight";
import { Platform } from "react-native";

/** The room a form leaves for the keyboard on Android; 0 on iOS, which adjusts by itself. */
export default function useKeyboardPadding(): number {
  const height = useKeyboardHeight();
  return Platform.OS === "android" ? height : 0;
}
