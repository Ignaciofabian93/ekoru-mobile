import refreshAccount from "@/lib/refreshAccount";
import { useEffect } from "react";
import { AppState } from "react-native";

/** Brings the account up to date when the app opens and each time it comes back to the front. */
export default function useAccountRefresh() {
  useEffect(() => {
    void refreshAccount();
    let wasAway = false;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") wasAway = true;
      if (state !== "active" || !wasAway) return;
      wasAway = false;
      void refreshAccount();
    });
    return () => subscription.remove();
  }, []);
}
