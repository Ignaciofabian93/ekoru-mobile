import {
  textAlignClass,
  textColorClass,
  textSizeClass,
  textWeightClass,
  type TextAlign,
  type TextColor,
  type TextSize,
  type TextWeight,
} from "@/design/text";
import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { Text as RNText } from "react-native";

interface TextProps extends ComponentProps<typeof RNText> {
  size?: TextSize;
  weight?: TextWeight;
  color?: TextColor;
  align?: TextAlign;
}

export function Text({
  size = "base",
  weight = "normal",
  color = "default",
  align = "left",
  className,
  ...props
}: TextProps) {
  return (
    <RNText
      className={cn(
        textSizeClass[size],
        textWeightClass[weight],
        textColorClass[color],
        textAlignClass[align],
        className,
      )}
      {...props}
    />
  );
}
