import { act, render } from "@testing-library/react-native";
import React from "react";

import TabLayout from "@/app/(tabs)/_layout";
import useCartStore from "@/store/useCartStore";

type Options = { href?: null; tabBarBadge?: number; tabBarAccessibilityLabel?: string };
const mockScreens = new Map<string, Options>();
const mockStorage = new Map<string, string>();

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, vars?: { count?: number }) => (vars ? `${key} ${vars.count}` : key),
  }),
}));
jest.mock("@/components/Navigation/i18n", () => ({ NAMESPACE: "navigation" }));
jest.mock("@/components/Navigation/Header/AppHeader", () => () => null);
jest.mock("@/components/Navigation/TabBar/CustomTabBar", () => () => null);
jest.mock("@/lib/storage", () => ({
  storage: {
    getString: (key: string) => mockStorage.get(key),
    set: (key: string, value: string) => mockStorage.set(key, value),
    remove: (key: string) => mockStorage.delete(key),
  },
}));
jest.mock("expo-router", () => {
  function Screen({ name, options }: { name: string; options: Options }) {
    mockScreens.set(name, options);
    return null;
  }
  function Tabs({ children }: { children: React.ReactNode }) {
    return children;
  }
  return { Tabs: Object.assign(Tabs, { Screen }) };
});

function addToCart(productId: number, quantity: number) {
  useCartStore.getState().addItem({
    productId,
    name: "Botella",
    unitPrice: 1000,
    currency: "CLP",
    sellerId: "s1",
    quantity,
  });
}

describe("TabLayout", () => {
  beforeEach(() => {
    mockScreens.clear();
    useCartStore.getState().clearCart();
  });

  it("has five tabs with publish in the middle", async () => {
    await render(<TabLayout />);
    const visible = [...mockScreens].filter(([, options]) => options.href !== null).map(([name]) => name);
    expect(visible).toEqual(["index", "recycle", "publish", "cart", "profile"]);
  });

  it("counts the cart's units on its tab, with no badge while it is empty", async () => {
    await render(<TabLayout />);
    expect(mockScreens.get("cart")).toMatchObject({
      tabBarBadge: undefined,
      tabBarAccessibilityLabel: "a11y.cart",
    });

    await act(() => addToCart(1, 1));
    expect(mockScreens.get("cart")).toMatchObject({
      tabBarBadge: 1,
      tabBarAccessibilityLabel: "a11y.cartWithOneItem",
    });

    await act(() => addToCart(2, 3));
    expect(mockScreens.get("cart")).toMatchObject({
      tabBarBadge: 4,
      tabBarAccessibilityLabel: "a11y.cartWithItems 4",
    });
  });
});
