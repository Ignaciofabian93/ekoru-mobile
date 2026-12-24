import { useEffect } from "react";
import { BackHandler } from "react-native";

/** Android's Back runs `onBack` while `isActive`, instead of leaving the screen. */
export default function useBackHandler(isActive: boolean, onBack: () => void) {
  useEffect(() => {
    if (!isActive) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [isActive, onBack]);
}
