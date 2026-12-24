import { iconSize } from "@/design/tokens";

export const chipSizeClass = {
  sm: "min-h-7 px-3",
  md: "min-h-9 px-3.5",
} as const;

export type ChipSize = keyof typeof chipSizeClass;

export const chipIconSize: Record<ChipSize, number> = { sm: iconSize.xs, md: iconSize.sm };
