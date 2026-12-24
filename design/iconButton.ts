import { colors, iconSize } from "@/design/tokens";
import { cross } from "@/design/variants";

const iconButtonSizeClass = {
  sm: "size-8",
  md: "size-10",
  lg: "size-12",
} as const;

// Each one sets a shadow: if it only came with a change of variant, NativeWind would break the screen.
const iconButtonVariantClass = {
  primary: "shadow-sm",
  surface: "border border-border-light bg-surface shadow-sm",
  outline: "border border-border-strong bg-surface shadow-none",
  ghost: "bg-transparent shadow-none",
  overlay: "bg-black/45 shadow-none",
} as const;

export type IconButtonSize = keyof typeof iconButtonSizeClass;
export type IconButtonVariant = keyof typeof iconButtonVariantClass;

export const iconButtonClass = cross(
  "flex items-center justify-center rounded-full",
  iconButtonVariantClass,
  iconButtonSizeClass,
);

export const iconButtonIconSize: Record<IconButtonSize, number> = {
  sm: iconSize.sm,
  md: iconSize.lg,
  lg: iconSize.xl,
};

export const iconButtonColor: Record<IconButtonVariant, string> = {
  primary: colors.white,
  surface: colors.foreground,
  outline: colors.foreground,
  ghost: colors.foregroundSecondary,
  overlay: colors.white,
};
