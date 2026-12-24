import useAuthStore from "@/store/useAuthStore";
import { useEffect } from "react";
import { AppState } from "react-native";

/** Short trips out of the app, like the camera, don't lock it. */
const LOCK_AFTER_MS = 60_000;

/** Whether the app waits for the fingerprint or face: when it opens, and on coming back after a while. */
export default function useAppLock(): boolean {
  const lock = useAuthStore((state) => state.lock);

  useEffect(() => {
    let leftAt = Infinity;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") leftAt = Date.now();
      if (state !== "active") return;
      if (Date.now() - leftAt >= LOCK_AFTER_MS) lock();
      leftAt = Infinity;
    });
    return () => subscription.remove();
  }, [lock]);

  return useAuthStore((state) => state.isLocked);
}
