import { useEffect } from "react";
import { AppState } from "react-native";

/** Runs `onReturn` when the app comes back to the front, while `isActive`. */
export default function useOnReturn(isActive: boolean, onReturn: () => void) {
  useEffect(() => {
    if (!isActive) return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") onReturn();
    });
    return () => subscription.remove();
  }, [isActive, onReturn]);
}
