import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

/** Height of the open keyboard, or 0. On Android it leaves out the bar under the screen. */
export default function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    // iOS tells it before the keyboard moves; Android, only once it is there.
    const isIos = Platform.OS === "ios";
    const show = Keyboard.addListener(isIos ? "keyboardWillShow" : "keyboardDidShow", (event) =>
      setHeight(event.endCoordinates.height),
    );
    const hide = Keyboard.addListener(isIos ? "keyboardWillHide" : "keyboardDidHide", () => setHeight(0));

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height;
}
