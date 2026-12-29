import { act, render, screen, within } from "@testing-library/react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useState } from "react";
import { Text } from "react-native";

import FloatingTabs, { TabBarSlot } from "../TabBar/FloatingTabs";

jest.mock("expo-blur", () => {
  const { View } = jest.requireActual("react-native");
  return { BlurTargetView: (props: object) => <View testID="pages" {...props} /> };
});
jest.mock("../TabBar/CustomTabBar", () => {
  const { Text } = jest.requireActual("react-native");
  return function Bar({ state }: { state: { index: number } }) {
    return <Text>{`bar on ${state.index}`}</Text>;
  };
});

let moveTo: (index: number) => void;

/** Stands in for the router, which draws the bar next to its pages. */
function Router() {
  const [index, setIndex] = useState(0);
  moveTo = setIndex;
  return (
    <>
      <Text>page</Text>
      <TabBarSlot {...({ state: { index } } as BottomTabBarProps)} />
    </>
  );
}

describe("FloatingTabs", () => {
  it("draws the bar over the pages, and not among them", async () => {
    await render(
      <FloatingTabs>
        <Router />
      </FloatingTabs>,
    );
    const pages = within(screen.getByTestId("pages"));
    expect(pages.getByText("page")).toBeOnTheScreen();
    expect(pages.queryByText("bar on 0")).toBeNull();
    expect(screen.getByText("bar on 0")).toBeOnTheScreen();
  });

  it("keeps the bar up to date with the router", async () => {
    await render(
      <FloatingTabs>
        <Router />
      </FloatingTabs>,
    );
    await act(() => moveTo(3));
    expect(screen.getByText("bar on 3")).toBeOnTheScreen();
  });
});
