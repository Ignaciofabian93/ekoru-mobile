import { TAB_BAR_GAP, TAB_BAR_HEIGHT, TAB_BAR_RADIUS } from "@/components/Layout/settings";
import { gradients } from "@/design/tokens";
import useRequireAuth from "@/hooks/useRequireAuth";
import { LinearGradient } from "expo-linear-gradient";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, type RefObject } from "react";
import { StyleSheet, useWindowDimensions, View, type ViewInstance } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PublishTabButton from "./PublishTabButton";
import TabBarGlass from "./TabBarGlass";
import TabButton from "./TabButton";

/** Drawn as a green button; visitors sign in first. */
const FEATURED_TAB = "publish";

const BAR_MARGIN = 14;
const BAR_MAX_WIDTH = 480;
const BAR_PADDING = 6;
/** Only around the bar: an elevation would show through the glass. */
const BAR_SHADOW = "0 8px 24px rgba(0, 0, 0, 0.16)";
const INDICATOR_SPRING = { damping: 18, stiffness: 200, mass: 0.8 };

interface CustomTabBarProps extends BottomTabBarProps {
  /** What passes behind the glass. */
  pages: RefObject<ViewInstance | null>;
}

/** A tray of glass that floats over the pages of the tabs. */
export default function CustomTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  pages,
}: CustomTabBarProps) {
  const { requireAuth } = useRequireAuth();
  const { bottom } = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  // `href: null` in the tab layout hides a route from the bar.
  const routes = state.routes.filter(
    (route) => StyleSheet.flatten(descriptors[route.key].options.tabBarItemStyle)?.display !== "none",
  );
  const activeKey = state.routes[state.index].key;
  const activeSlot = routes.findIndex((route) => route.key === activeKey);
  const featuredSlot = routes.findIndex((route) => route.name === FEATURED_TAB);
  // The green button marks itself as active, and a hidden route has no slot.
  const showIndicator = activeSlot >= 0 && activeSlot !== featuredSlot;

  const width = Math.min(windowWidth - BAR_MARGIN * 2, BAR_MAX_WIDTH);
  const tabWidth = (width - BAR_PADDING * 2) / routes.length;
  // With no tab to mark, it waits unseen under the green button.
  const indicatorX = (showIndicator ? activeSlot : featuredSlot) * tabWidth;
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
      className="pointer-events-box-none absolute inset-x-0 flex items-center"
      style={{ bottom: bottom + TAB_BAR_GAP }}
    >
      <View
        className="flex flex-row"
        style={{
          width,
          height: TAB_BAR_HEIGHT,
          borderRadius: TAB_BAR_RADIUS,
          paddingHorizontal: BAR_PADDING,
          boxShadow: BAR_SHADOW,
        }}
      >
        <TabBarGlass pages={pages} />
        {/* As wide as a tab, so what it holds is always centered, whatever its size. */}
        <Animated.View
          className="absolute inset-y-0 flex items-center justify-center"
          style={[{ left: BAR_PADDING, width: tabWidth }, indicatorStyle]}
        >
          <LinearGradient
            colors={gradients.river}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            className="size-11.5 rounded-full"
          />
        </Animated.View>

        {routes.map((route, slot) => {
          const { options } = descriptors[route.key];
          const isFocused = route.key === activeKey;
          const isFeatured = route.name === FEATURED_TAB;

          const onPress = () => {
            if (isFeatured && !requireAuth()) return;
            const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) navigateToTab(route.key);
          };

          const button = {
            accessibilityLabel: options.tabBarAccessibilityLabel ?? options.title ?? route.name,
            isFocused,
            icon: options.tabBarIcon,
            onPress,
            onLongPress: () => emitter.emit({ type: "tabLongPress", target: route.key }),
          };

          return isFeatured ? (
            <PublishTabButton key={route.key} {...button} />
          ) : (
            <TabButton
              key={route.key}
              badge={options.tabBarBadge}
              x={slot * tabWidth}
              highlightX={translateX}
              {...button}
            />
          );
        })}
      </View>
    </View>
  );
}
