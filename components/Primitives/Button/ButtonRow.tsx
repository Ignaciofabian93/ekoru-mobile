import { LARGE_TEXT } from "@/design/text";
import clsx from "clsx";
import { Children, type ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";

/** `fullWidth` buttons side by side, all as wide; one under the other when the text is large. */
export default function ButtonRow({ children }: { children: ReactNode }) {
  const isStacked = useWindowDimensions().fontScale > LARGE_TEXT;

  return (
    <View className={clsx("flex gap-3", isStacked ? "flex-col" : "flex-row")}>
      {Children.map(children, (button) =>
        button ? <View className={clsx(!isStacked && "flex-1")}>{button}</View> : null,
      )}
    </View>
  );
}
