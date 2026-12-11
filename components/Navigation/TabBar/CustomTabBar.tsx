import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Dimensions, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { borderRadius, colors, fontFamily, fontSize } from "@/design/tokens";
import { useIsAuthenticated } from "@/store/useAuthStore";

// Tabs that immediately redirect guests to auth (no landing screen shown)
const PROTECTED_TABS = ["publish", "notifications"];

// The active tab sits on the same cyan wash as the header's active section pill.
const INDICATOR_WIDTH = 58;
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

  const tabCount = state.routes.length;
  const screenWidth = Dimensions.get("window").width;
  const horizontalPadding = 8;
  const tabWidth = (screenWidth - horizontalPadding * 2) / tabCount;

  const translateX = useSharedValue(state.index * tabWidth + (tabWidth - INDICATOR_WIDTH) / 2);

  useEffect(() => {
    translateX.value = withSpring(state.index * tabWidth + (tabWidth - INDICATOR_WIDTH) / 2, SPRING_CONFIG);
    return () => cancelAnimation(translateX);
  }, [state.index, tabWidth, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 10 }]}>
      <Animated.View style={[styles.indicator, { left: horizontalPadding }, indicatorStyle]} />

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === "string" ? options.tabBarLabel : (options.title ?? route.name);
        const isFocused = state.index === index;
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

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={onLongPress}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={label}
            style={styles.tabItem}
          >
            {options.tabBarIcon?.({ focused: isFocused, color, size: 24 })}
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
    width: INDICATOR_WIDTH,
    height: INDICATOR_HEIGHT,
    borderRadius: borderRadius.md,
    backgroundColor: colors.navActiveBg,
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
});
