// Display sizes tighten their tracking.
export const titleSizeClass = {
  h1: "text-4xl tracking-tight",
  h2: "text-3xl tracking-tight",
  h3: "text-2xl tracking-tight",
  h4: "text-xl",
  h5: "text-lg",
  h6: "text-base",
} as const;

export type TitleLevel = keyof typeof titleSizeClass;
