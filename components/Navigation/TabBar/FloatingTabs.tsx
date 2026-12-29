import { BlurTargetView } from "expo-blur";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { ViewInstance } from "react-native";
import CustomTabBar from "./CustomTabBar";

const ShowBar = createContext<(bar: BottomTabBarProps) => void>(() => undefined);

/** The pages of the tabs with the bar over them, and not among them: glass can't blur what holds it. */
export default function FloatingTabs({ children }: { children: ReactNode }) {
  const pages = useRef<ViewInstance>(null);
  const [bar, setBar] = useState<BottomTabBarProps>();

  return (
    <ShowBar value={setBar}>
      <BlurTargetView ref={pages} style={{ flex: 1 }}>
        {children}
      </BlurTargetView>
      {bar ? <CustomTabBar {...bar} pages={pages} /> : null}
    </ShowBar>
  );
}

/** What the router draws as its bar: nothing there, it hands it over to `FloatingTabs`. */
export function TabBarSlot(bar: BottomTabBarProps) {
  const showBar = useContext(ShowBar);
  useLayoutEffect(() => showBar(bar), [showBar, bar]);
  return null;
}
