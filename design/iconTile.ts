export const iconTileSizeClass = {
  xs: "size-7 rounded-sm",
  sm: "size-9 rounded-md",
  md: "size-11 rounded-lg",
  lg: "size-14 rounded-xl",
  xl: "size-20 rounded-2xl",
} as const;

export type IconTileSize = keyof typeof iconTileSizeClass;

export const iconTileIconSize: Record<IconTileSize, number> = { xs: 14, sm: 18, md: 22, lg: 28, xl: 40 };
