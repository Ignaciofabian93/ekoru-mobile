import { TAB_BAR_GAP, TAB_BAR_HEIGHT } from "@/components/Layout/settings";
import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { useContext } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** How much of a screen the floating bar covers, from the bottom; nothing off the tabs. */
export default function useTabBarRoom(): number {
  const { bottom } = useSafeAreaInsets();
  const isOnTabs = useContext(BottomTabBarHeightContext) !== undefined;
  return isOnTabs ? bottom + TAB_BAR_GAP + TAB_BAR_HEIGHT : 0;
}
