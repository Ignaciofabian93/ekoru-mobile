import type { TextSize } from "@/design/text";

export const avatarSizeClass = {
  xs: "size-7",
  sm: "size-10",
  md: "size-14",
  lg: "size-20",
  xl: "size-28",
} as const;

export type AvatarSize = keyof typeof avatarSizeClass;

export const avatarTextSize: Record<AvatarSize, TextSize> = {
  xs: "xs",
  sm: "sm",
  md: "lg",
  lg: "2xl",
  xl: "4xl",
};
