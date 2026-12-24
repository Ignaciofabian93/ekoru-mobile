export const badgeSizeClass = {
  small: "min-h-5 gap-1 px-2",
  medium: "min-h-6 gap-1.5 px-2.5",
  large: "min-h-7 gap-1.5 px-3",
} as const;

export type BadgeSize = keyof typeof badgeSizeClass;

export const badgeIconSize: Record<BadgeSize, number> = { small: 11, medium: 13, large: 15 };
