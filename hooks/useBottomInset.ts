import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { useContext } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Space for the system bar below a screen; none on the tabs, which go on under their floating bar. */
export default function useBottomInset(): number {
  const { bottom } = useSafeAreaInsets();
  const isOnTabs = useContext(BottomTabBarHeightContext) !== undefined;
  return isOnTabs ? 0 : bottom;
}
