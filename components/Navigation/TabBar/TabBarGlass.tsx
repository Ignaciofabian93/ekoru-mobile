import { TAB_BAR_RADIUS } from "@/components/Layout/settings";
import { BlurView } from "expo-blur";
import { useState, type RefObject } from "react";
import { Platform, StyleSheet, View, type ViewInstance } from "react-native";

/** Before Android 12 nothing can blur what passes behind, so the glass is almost white. */
const CAN_BLUR = Platform.OS !== "android" || Number(Platform.Version) >= 31;

/** The frosted glass of the bar; Android asks for the view it blurs. */
export default function TabBarGlass({ pages }: { pages: RefObject<ViewInstance | null> }) {
  const [isLaidOut, setLaidOut] = useState(false);

  return (
    <BlurView
      tint="systemChromeMaterialLight"
      intensity={CAN_BLUR ? 60 : 95}
      // expo-blur loses its strength when it gets its target, so the blur starts after that.
      blurMethod={isLaidOut ? "dimezisBlurViewSdk31Plus" : "none"}
      blurTarget={pages}
      onLayout={() => setLaidOut(true)}
      style={styles.glass}
    >
      {/* Drawn over the glass: a border of its own leaves a thin gap at the corners. */}
      <View className="absolute inset-0 border border-white/70" style={{ borderRadius: TAB_BAR_RADIUS }} />
    </BlurView>
  );
}

const styles = StyleSheet.create({
  glass: { ...StyleSheet.absoluteFill, borderRadius: TAB_BAR_RADIUS },
});
