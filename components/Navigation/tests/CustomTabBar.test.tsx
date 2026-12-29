import { fireEvent, render, screen } from "@testing-library/react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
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
      View: (props: object) => <View testID="animated" {...props} />,
    },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: (style: () => object) => style(),
    useSharedValue: (value: number) => ({ value }),
    withSpring: (value: number) => value,
    withTiming: (value: number) => value,
  };
});

const TABS = ["index", "recycle", "publish", "cart", "profile"];
const emitter = { emit: jest.fn(() => ({ defaultPrevented: false })) };
const navigateToTab = jest.fn();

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
  const props = { state: { index: names.indexOf(active), routes }, descriptors, emitter, navigateToTab };
  return render(<CustomTabBar {...(props as unknown as BottomTabBarProps)} pages={{ current: null }} />);
}

const animatedStyles = () =>
  screen.getAllByTestId("animated").map(({ props }) => StyleSheet.flatten(props.style));

/** It is drawn first, under the tabs. */
const indicatorStyle = () => animatedStyles()[0];

/** The white copy of each icon, in the order of the tabs that have one. */
const whiteIcons = () =>
  animatedStyles()
    .slice(1)
    .map(({ opacity }) => opacity);

/** The slot, counted from the left, whose middle the indicator sits on. */
function indicatorSlot() {
  const style = indicatorStyle();
  const barWidth = Math.min(Dimensions.get("window").width - 28, 480);
  const slotWidth = (barWidth - 12) / TABS.length;
  return (style.transform[0].translateX + style.width / 2) / slotWidth - 0.5;
}

describe("CustomTabBar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthenticated = false;
  });

  it("shows the tabs in order, without the hidden ones", async () => {
    await renderBar();
    const labels = screen.getAllByRole("button").map((button) => button.props.accessibilityLabel);
    expect(labels).toEqual(TABS);
  });

  it("opens the cart tab, for guests too", async () => {
    await renderBar();
    await fireEvent.press(screen.getByLabelText("cart"));
    expect(navigateToTab).toHaveBeenCalledWith("cart");
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("sends guests to sign in when they press publish", async () => {
    await renderBar();
    await fireEvent.press(screen.getByLabelText("publish"));
    expect(mockPush).toHaveBeenCalledWith("/(auth)");
    expect(navigateToTab).not.toHaveBeenCalled();
  });

  it("opens publish for signed-in users", async () => {
    mockAuthenticated = true;
    await renderBar();
    await fireEvent.press(screen.getByLabelText("publish"));
    expect(navigateToTab).toHaveBeenCalledWith("publish");
  });

  it("shows a tab's badge and its own accessibility label", async () => {
    await renderBar("index", { cart: { tabBarBadge: 4, tabBarAccessibilityLabel: "My cart, 4 items" } });
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByLabelText("My cart, 4 items")).toBeTruthy();
  });

  it("caps the badge at 99+", async () => {
    await renderBar("index", { cart: { tabBarBadge: 120 } });
    expect(screen.getByText("99+")).toBeTruthy();
  });

  it.each([
    ["index", 0],
    ["recycle", 1],
    ["cart", 3],
    ["profile", 4],
  ])("keeps the highlight under %s", async (name, slot) => {
    await renderBar(name);
    expect(indicatorStyle().opacity).toBe(1);
    expect(indicatorSlot()).toBeCloseTo(slot);
  });

  it.each(["publish", "notifications"])("hides the highlight on %s", async (name) => {
    await renderBar(name);
    expect(indicatorStyle().opacity).toBe(0);
    expect(whiteIcons()).toEqual([0, 0, 0, 0]);
  });

  it("turns white only the icon over the highlight", async () => {
    await renderBar("cart");
    expect(whiteIcons()).toEqual([0, 0, 1, 0]);
  });
});
