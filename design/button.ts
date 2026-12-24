import { colors, gradients, iconSize } from "@/design/tokens";
import { cross } from "@/design/variants";
import { withAlpha } from "@/utils/color";

const buttonBaseClass = "relative flex min-w-35 flex-row items-center justify-center overflow-hidden border";

const buttonSizeClass = {
  sm: "min-h-8 rounded-sm px-3.5 py-2",
  md: "min-h-10 rounded-md px-5 py-3",
  lg: "min-h-12 rounded-md px-6 py-4",
} as const;

const buttonVariantClass = {
  primary: "border-primary",
  secondary: "border-secondary-dark",
  outline: "border-secondary-dark bg-white",
  ghost: "border-transparent bg-transparent",
  error: "border-red-600",
} as const;

export type ButtonSize = keyof typeof buttonSizeClass;
export type ButtonVariant = keyof typeof buttonVariantClass;

export const buttonClass = cross(buttonBaseClass, buttonVariantClass, buttonSizeClass);

/** Left → right stops; flat variants have none. */
export const buttonGradient: Partial<Record<ButtonVariant, readonly [string, string, ...string[]]>> = {
  primary: gradients.primaryButton,
  secondary: [colors.secondaryDark, withAlpha(colors.secondaryDark, 0.6)],
  error: [colors.dangerDark, withAlpha(colors.dangerDark, 0.6)],
};

export const buttonContentClass: Record<ButtonSize, string> = {
  sm: "flex shrink flex-row items-center gap-1",
  md: "flex shrink flex-row items-center gap-2",
  lg: "flex shrink flex-row items-center gap-2",
};

export const buttonLabelColor: Record<ButtonVariant, string> = {
  primary: colors.onPrimary,
  secondary: colors.onPrimary,
  outline: colors.secondaryDark,
  ghost: colors.foreground,
  error: colors.onPrimary,
};

export const buttonIconSize: Record<ButtonSize, number> = {
  sm: iconSize.sm,
  md: iconSize.md,
  lg: iconSize.lg,
};
