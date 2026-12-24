import {
  textAlignClass,
  textColorClass,
  textWeightClass,
  type TextAlign,
  type TextColor,
  type TextWeight,
} from "@/design/text";
import { titleSizeClass, type TitleLevel } from "@/design/title";
import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { Text as RNText, useWindowDimensions } from "react-native";

interface TitleProps extends ComponentProps<typeof RNText> {
  level?: TitleLevel;
  /** Visual size, when it differs from the semantic level. */
  size?: TitleLevel;
  weight?: TextWeight;
  color?: TextColor;
  align?: TextAlign;
}

export function Title({
  level = "h1",
  size = level,
  weight = "bold",
  color = "default",
  align = "left",
  className,
  ...props
}: TitleProps) {
  const { fontScale } = useWindowDimensions();
  const classes = cn(
    titleSizeClass[size],
    "leading-tight",
    textWeightClass[weight],
    textColorClass[color],
    textAlignClass[align],
    className,
  );

  return (
    <RNText
      accessibilityRole="header"
      // With large text, Android enlarges big figures less than small ones: a set line height cuts the letters
      className={fontScale > 1 ? classes.replace(/leading-\S+/, "") : classes}
      {...props}
    />
  );
}
