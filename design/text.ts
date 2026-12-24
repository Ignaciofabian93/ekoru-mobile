/** Past this much larger than normal, labels don't fit side by side: rows stack, and tabs stop growing. */
export const LARGE_TEXT = 1.3;

export const textSizeClass = {
  xs: "text-xs",
  sm: "text-sm",
  base: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-2xl",
  "3xl": "text-3xl",
  "4xl": "text-4xl",
} as const;

export const textWeightClass = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
} as const;

export const textColorClass = {
  default: "text-foreground",
  primary: "text-primary",
  primaryDark: "text-primary-dark",
  secondary: "text-foreground-secondary",
  tertiary: "text-foreground-tertiary",
  error: "text-danger",
  success: "text-success",
  white: "text-white",
} as const;

export const textAlignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

export type TextSize = keyof typeof textSizeClass;
export type TextWeight = keyof typeof textWeightClass;
export type TextColor = keyof typeof textColorClass;
export type TextAlign = keyof typeof textAlignClass;
