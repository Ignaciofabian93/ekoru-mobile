import { colors } from "@/design/tokens";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function StatusBarBackdrop() {
  const { top } = useSafeAreaInsets();

  return (
    <>
      <StatusBar style="light" />
      <View style={[styles.strip, { height: top }]} />
    </>
  );
}

const styles = StyleSheet.create({
  strip: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.statusBar,
    pointerEvents: "none",
    zIndex: 1000,
    // On Android elevation decides stacking before zIndex does: the drawer
    // panel sits at elevation 5, so the strip needs more. No shadow, though.
    elevation: 6,
    shadowColor: "transparent",
  },
});
