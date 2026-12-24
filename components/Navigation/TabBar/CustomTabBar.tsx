import useRequireAuth from "@/hooks/useRequireAuth";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PublishTabButton from "./PublishTabButton";
import TabButton from "./TabButton";

/** Drawn as a raised button; visitors sign in first. */
const FEATURED_TAB = "publish";

const BAR_PADDING = 8;
const INDICATOR_MAX_WIDTH = 58;
const INDICATOR_SPRING = { damping: 18, stiffness: 200, mass: 0.8 };

export default function CustomTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { requireAuth } = useRequireAuth();
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // `href: null` in the tab layout hides a route from the bar.
  const routes = state.routes.filter(
    (route) => StyleSheet.flatten(descriptors[route.key].options.tabBarItemStyle)?.display !== "none",
  );
  const activeKey = state.routes[state.index].key;
  const activeSlot = routes.findIndex((route) => route.key === activeKey);
  // The raised button marks itself as active, and a hidden route has no slot.
  const showIndicator = activeSlot >= 0 && routes[activeSlot].name !== FEATURED_TAB;

  const tabWidth = (width - BAR_PADDING * 2) / routes.length;
  const indicatorWidth = Math.min(INDICATOR_MAX_WIDTH, tabWidth - 4);
  const indicatorX = Math.max(activeSlot, 0) * tabWidth + (tabWidth - indicatorWidth) / 2;
  const translateX = useSharedValue(indicatorX);

  useEffect(() => {
    translateX.value = withSpring(indicatorX, INDICATOR_SPRING);
    return () => cancelAnimation(translateX);
  }, [indicatorX, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showIndicator ? 1 : 0, { duration: 180 }),
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View
      className="flex flex-row border-t border-border-strong bg-surface pt-2 shadow-xl"
      // The shadow goes up.
      style={{
        paddingHorizontal: BAR_PADDING,
        paddingBottom: bottom + 10,
        shadowOffset: { width: 0, height: -2 },
      }}
    >
      <Animated.View
        className="absolute top-1.5 h-12.5 rounded-md bg-surface-active"
        style={[{ left: BAR_PADDING, width: indicatorWidth }, indicatorStyle]}
      />

      {routes.map((route) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === "string" ? options.tabBarLabel : (options.title ?? route.name);
        const isFocused = route.key === activeKey;
        const isFeatured = route.name === FEATURED_TAB;

        const onPress = () => {
          if (isFeatured && !requireAuth()) return;
          const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) navigateToTab(route.key);
        };

        const button = {
          label,
          accessibilityLabel: options.tabBarAccessibilityLabel ?? label,
          isFocused,
          icon: options.tabBarIcon,
          onPress,
          onLongPress: () => emitter.emit({ type: "tabLongPress", target: route.key }),
        };

        return isFeatured ? (
          <PublishTabButton key={route.key} {...button} />
        ) : (
          <TabButton key={route.key} badge={options.tabBarBadge} {...button} />
        );
      })}
    </View>
  );
}
