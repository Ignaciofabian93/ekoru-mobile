import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** The dark strip behind the system status bar. */
export default function StatusBarBackdrop() {
  const { top } = useSafeAreaInsets();

  return (
    <>
      <StatusBar style="light" />
      <View
        pointerEvents="none"
        className="absolute inset-x-0 top-0 z-[1000] bg-status-bar"
        // Android stacks by elevation first, and the drawer's is 5.
        style={{ height: top, elevation: 6, shadowColor: "transparent" }}
      />
    </>
  );
}
