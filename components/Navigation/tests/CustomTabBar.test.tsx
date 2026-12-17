import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { Dimensions, StyleSheet } from "react-native";

import CustomTabBar from "../TabBar/CustomTabBar";

const mockPush = jest.fn();
let mockAuthenticated = false;

jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/store/useAuthStore", () => ({ useIsAuthenticated: () => mockAuthenticated }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
jest.mock("react-native-reanimated", () => {
  const { Text, View } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: {
      Text,
      View: (props: object) => <View testID="indicator" {...props} />,
    },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: (style: () => object) => style(),
    useSharedValue: (value: number) => ({ value }),
    withSpring: (value: number) => value,
    withTiming: (value: number) => value,
  };
});

const TABS = ["index", "recycle", "publish", "cart", "profile"];
const navigation = { emit: jest.fn(() => ({ defaultPrevented: false })), navigate: jest.fn() };

function renderBar(active = "index", options: Record<string, object> = {}) {
  // A file the layout hides still reaches the bar as a route, after the others.
  const names = [...TABS, "notifications"];
  const routes = names.map((name) => ({ key: name, name }));
  const descriptors = Object.fromEntries(
    names.map((name) => [
      name,
      {
        options: {
          title: name,
          ...(name === "notifications" && { tabBarItemStyle: { display: "none" } }),
          ...options[name],
        },
      },
    ]),
  );
  const props = { state: { index: names.indexOf(active), routes }, descriptors, navigation };
  return render(<CustomTabBar {...(props as unknown as BottomTabBarProps)} />);
}

const indicatorStyle = () => StyleSheet.flatten(screen.getByTestId("indicator").props.style);

/** The slot, counted from the left, whose middle the indicator sits on. */
function indicatorSlot() {
  const style = indicatorStyle();
  const slotWidth = (Dimensions.get("window").width - 16) / TABS.length;
  return (style.transform[0].translateX + style.width / 2) / slotWidth - 0.5;
}

describe("CustomTabBar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthenticated = false;
  });

  it("shows the tabs in order, without the hidden ones", () => {
    renderBar();
    const labels = screen.getAllByRole("button").map((button) => button.props.accessibilityLabel);
    expect(labels).toEqual(TABS);
  });

  it("opens the cart tab, for guests too", () => {
    renderBar();
    fireEvent.press(screen.getByLabelText("cart"));
    expect(navigation.navigate).toHaveBeenCalledWith("cart", undefined);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("sends guests to sign in when they press publish", () => {
    renderBar();
    fireEvent.press(screen.getByLabelText("publish"));
    expect(mockPush).toHaveBeenCalledWith("/(auth)");
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it("opens publish for signed-in users", () => {
    mockAuthenticated = true;
    renderBar();
    fireEvent.press(screen.getByLabelText("publish"));
    expect(navigation.navigate).toHaveBeenCalledWith("publish", undefined);
  });

  it("shows a tab's badge and its own accessibility label", () => {
    renderBar("index", { cart: { tabBarBadge: 4, tabBarAccessibilityLabel: "My cart, 4 items" } });
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByLabelText("My cart, 4 items")).toBeTruthy();
  });

  it("caps the badge at 99+", () => {
    renderBar("index", { cart: { tabBarBadge: 120 } });
    expect(screen.getByText("99+")).toBeTruthy();
  });

  it.each([
    ["index", 0],
    ["recycle", 1],
    ["cart", 3],
    ["profile", 4],
  ])("keeps the highlight under %s", (name, slot) => {
    renderBar(name);
    expect(indicatorStyle().opacity).toBe(1);
    expect(indicatorSlot()).toBeCloseTo(slot);
  });

  it.each(["publish", "notifications"])("hides the highlight on %s", (name) => {
    renderBar(name);
    expect(indicatorStyle().opacity).toBe(0);
  });
});
