import { colors, tones, type Tone } from "@/design/tokens";
import { withAlpha } from "@/utils/color";

/** The soft fade of badges, chips and labels (web `bg-linear-120 from-x to-x/60`). */
export const softGradient = (tone: Tone) => ({
  colors: [tones[tone], withAlpha(tones[tone], 0.6)] as const,
  start: { x: 0, y: 0.2 },
  end: { x: 1, y: 0.8 },
});

export const softGradientBorderClass: Record<Tone, string> = {
  sage: "border-green-700",
  emerald: "border-emerald-700",
  lime: "border-primary-active",
  teal: "border-teal-700",
  cyan: "border-secondary-dark",
  sky: "border-sky-700",
  blue: "border-blue-700",
  violet: "border-violet-700",
  amber: "border-amber-700",
  orange: "border-orange-700",
  rose: "border-rose-700",
  red: "border-red-700",
  scarlet: "border-danger",
  wine: "border-red-900",
  slate: "border-gray-800",
  gray: "border-gray-600",
};

/** The bands screens open with: solid for two thirds, then a light corner. */
export const headerGradients = {
  sage: [colors.natureSageDark, colors.natureSageDark, colors.natureSageLight],
  coral: [colors.natureCoralDark, colors.natureCoralDark, colors.natureCoralLight],
  purple: [colors.naturePurpleDark, colors.naturePurpleDark, colors.naturePurpleLight],
  ocean: [colors.natureOceanDark, colors.natureOceanDark, colors.natureOceanLight],
  teal: [colors.natureTealDark, colors.natureTealDark, colors.natureTealLight],
} as const;

export type HeaderTone = keyof typeof headerGradients;
