import { Text } from "@/components/Primitives/Text/Text";
import { animation, borderRadius, colors, fontFamily, fontSize } from "@/design/tokens";
import { useIsAuthenticated } from "@/store/useAuthStore";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Dimensions, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PublishTabButton from "./PublishTabButton";

// Tabs that immediately redirect guests to auth (no landing screen shown)
const PROTECTED_TABS = ["publish"];
// Drawn as a raised button instead of a plain tab
const FEATURED_TAB = "publish";

// The active tab sits on the same cyan wash as the header's active section pill.
const INDICATOR_MAX_WIDTH = 58;
const INDICATOR_HEIGHT = 50;
const SPRING_CONFIG = {
  damping: 18,
  stiffness: 200,
  mass: 0.8,
};

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const insets = useSafeAreaInsets();

  // `href: null` in the tab layout hides a route from the bar.
  const routes = state.routes.filter(
    (route) => StyleSheet.flatten(descriptors[route.key].options.tabBarItemStyle)?.display !== "none",
  );
  const activeKey = state.routes[state.index].key;
  const activeSlot = routes.findIndex((route) => route.key === activeKey);
  // The raised button marks itself as active, and a hidden route has no slot.
  const showIndicator = activeSlot >= 0 && routes[activeSlot].name !== FEATURED_TAB;

  const screenWidth = Dimensions.get("window").width;
  const horizontalPadding = 8;
  const tabWidth = (screenWidth - horizontalPadding * 2) / routes.length;

  // Narrow phones have less room per slot than the full-size indicator.
  const indicatorWidth = Math.min(INDICATOR_MAX_WIDTH, tabWidth - 4);
  const indicatorX = Math.max(activeSlot, 0) * tabWidth + (tabWidth - indicatorWidth) / 2;
  const translateX = useSharedValue(indicatorX);

  useEffect(() => {
    translateX.value = withSpring(indicatorX, SPRING_CONFIG);
    return () => cancelAnimation(translateX);
  }, [indicatorX, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showIndicator ? 1 : 0, { duration: animation.durationFast }),
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 10 }]}>
      <Animated.View
        style={[styles.indicator, { left: horizontalPadding, width: indicatorWidth }, indicatorStyle]}
      />

      {routes.map((route) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === "string" ? options.tabBarLabel : (options.title ?? route.name);
        const isFocused = route.key === activeKey;
        const accessibilityLabel = options.tabBarAccessibilityLabel ?? label;
        const badge = options.tabBarBadge;
        const color = isFocused ? colors.navActiveText : colors.foregroundSecondary;
        const isProtected = PROTECTED_TABS.includes(route.name);

        const onPress = () => {
          // Guests: hard-redirect to auth for protected tabs
          if (isProtected && !isAuthenticated) {
            router.push("/(auth)");
            return;
          }

          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        if (route.name === FEATURED_TAB) {
          return (
            <PublishTabButton
              key={route.key}
              label={label}
              accessibilityLabel={accessibilityLabel}
              isFocused={isFocused}
              icon={options.tabBarIcon}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        }

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={onLongPress}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={accessibilityLabel}
            style={styles.tabItem}
          >
            <View>
              {options.tabBarIcon?.({ focused: isFocused, color, size: 24 })}
              {badge !== undefined && (
                <View style={styles.badge}>
                  <Text
                    size="xs"
                    weight="bold"
                    color="white"
                    allowFontScaling={false}
                    style={styles.badgeText}
                  >
                    {typeof badge === "number" && badge > 99 ? "99+" : String(badge)}
                  </Text>
                </View>
              )}
            </View>
            <Animated.Text
              style={[styles.label, { color, fontFamily: isFocused ? fontFamily.bold : fontFamily.medium }]}
              numberOfLines={1}
            >
              {label}
            </Animated.Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
    shadowColor: colors.foreground,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 8,
  },
  indicator: {
    position: "absolute",
    top: 6,
    height: INDICATOR_HEIGHT,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceActive,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  badge: {
    position: "absolute",
    top: -6,
    left: 14,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondaryDark,
  },
  badgeText: {
    lineHeight: 14,
  },
});
