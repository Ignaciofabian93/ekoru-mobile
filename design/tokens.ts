/**
 * EKORU Design Tokens
 * ─────────────────────────────────────────────────────────────────
 * Single source of truth for all design values used in:
 *   • React Native StyleSheet  →  import { tokens } from "@/design/tokens"
 *   • NativeWind (Tailwind)    →  tailwind.config.js reads this file
 *
 * ─────────────────────────────────────────────────────────────────
 */

// ─── Color primitives (inlined for RN bundle compatibility) ──────
const raw = {
  lime50:    "#f7fee7",
  lime200:   "#d9f99d",
  lime300:   "#bef264",
  lime400:   "#a3e635",
  lime500:   "#84cc16",
  lime600:   "#65a30d",
  lime700:   "#4d7c0f",
  lime800:   "#365314",

  cyan300:   "#67e8f9",
  cyan400:   "#22d3ee",
  cyan700:   "#0e7490",

  amber400:  "#fbbf24",
  amber500:  "#f59e0b",

  red400:    "#f87171",
  red500:    "#ef4444",
  red600:    "#dc2626",
  red700:    "#b91c1c",
  red900:    "#7f1d1d",
  green500:  "#22c55e",
  yellow500: "#eab308",
  blue500:   "#3b82f6",

  gray50:    "#f9fafb",
  gray100:   "#f3f4f6",
  gray200:   "#e5e7eb",
  gray300:   "#d1d5db",
  gray400:   "#9ca3af",
  gray600:   "#4b5563",
  gray700:   "#374151",
  gray800:   "#1f2937",

  slate200:  "#e2e8f0",
  slate400:  "#94a3b8",
  slate900:  "#0f172a",

  sky500:    "#0ea5e9",
  sky700:    "#0369a1",

  zinc100:   "#f4f4f5",
  zinc700:   "#3f3f46",
  zinc800:   "#27272a",
  zinc900:   "#18181b",

  violet500: "#8b5cf6",
  violet800: "#5b21b6",

  teal500:   "#14b8a6",
  teal700:   "#0f766e",
  teal800:   "#115e59",

  emerald600: "#059669",
  green700:   "#15803d",

  amber50:   "#fffbeb",
  amber700:  "#b45309",
  amber800:  "#92400e",

  // Nature palette — light/dark pairs for header gradients
  violet200:   "#ddd6fe",
  violet700:   "#6d28d9",

  teal200:     "#99f6e4",
  teal600:     "#0d9488",

  emerald200:  "#bbf7d0",
  emerald700:  "#15803d",

  orange200:   "#fed7aa",
  orange700:   "#c2410c",

  blue200:     "#bfdbfe",
  blue700:     "#1d4ed8",

  rose200:     "#fecdd3",
  rose700:     "#be123c",

  white:       "#ffffff",
} as const;

// ─── Color tokens (semantic) ──────────────────────────────────────
export const colors = {
  // Brand — primary (Lime)
  primary:              raw.lime600,
  primaryHover:         raw.lime400,
  primaryActive:        raw.lime700,
  primaryDark:          raw.lime800,
  primaryLight:         raw.lime500,
  primaryLightBg:       raw.lime50,
  navbar:               raw.lime200,
  navbarHover:          raw.lime300,
  navbarDark:           raw.lime800,

  // Brand — secondary (Cyan)
  secondary:            raw.cyan400,
  secondaryDark:        raw.cyan700,
  secondaryHover:       raw.cyan300,

  // Brand — accent (Amber)
  accent:               raw.amber500,
  accentHover:          raw.amber400,

  // Feedback
  danger:               raw.red500,
  dangerHover:          raw.red400,
  dangerDark:           raw.red600,
  success:              raw.green500,
  warning:              raw.yellow500,
  info:                 raw.blue500,

  // Backgrounds
  // Page background — matches the web app's `--color-background`.
  background:           "#f5f6f1",
  backgroundSecondary:  raw.gray50,
  backgroundTertiary:   raw.gray100,

  // Surfaces
  surface:              "#ffffff",
  surfaceHover:         raw.gray50,
  surfaceActive:        raw.gray100,

  // Foreground / Text
  foreground:           raw.gray800,
  foregroundSecondary:  raw.gray600,
  foregroundTertiary:   raw.gray400,
  foregroundMuted:      raw.gray300,
  onPrimary:            "#ffffff",

  // Borders
  border:               "#a8a8a8",
  borderLight:          raw.gray100,
  borderStrong:         raw.gray300,
  borderFocus:          raw.lime500,

  // Nature — header gradient pairs (use as [light, dark, light])
  naturePurpleLight:    raw.violet200,
  naturePurpleDark:     raw.violet700,

  natureTealLight:      raw.teal200,
  natureTealDark:       raw.teal600,

  natureSageLight:      raw.emerald200,
  natureSageDark:       raw.emerald700,

  natureCoralLight:     raw.orange200,
  natureCoralDark:      raw.orange700,

  natureOceanLight:     raw.blue200,
  natureOceanDark:      raw.blue700,

  natureRoseLight:      raw.rose200,
  natureRoseDark:       raw.rose700,

  // Inputs
  inputBg:              "#ffffff",
  inputBorder:          raw.gray300,
  inputBorderHover:     raw.gray400,
  inputBorderFocus:     raw.lime500,
  inputText:            raw.gray800,
  inputPlaceholder:     raw.gray400,
  inputDisabled:        raw.gray100,

  // Card chrome (web `ProductCards/styles.ts`, `BusinessCards/styles.ts`)
  cardBorder:           "rgba(148,163,184,0.4)",  // slate-400/40
  cardBorderSoft:       "rgba(226,232,240,0.8)",  // slate-200/80
  cardDivider:          raw.slate200,
  cardShadow:           raw.slate900,

  // Navigation active state (web subheader pills: secondary/10 + secondary-dark)
  navActiveBg:          "rgba(34,211,238,0.10)",
  navActiveText:        raw.cyan700,

  // The strip behind the system status bar (light icons go on top).
  statusBar:            raw.slate900,

  white:                raw.white,
} as const;

// ─── Gradients (nature palette, dark → light stops) ──────────────
// Hero/carousel slide backgrounds — white text goes on top, so every triple
// starts dark enough to keep contrast. Mirrors web `design/tokens.ts`.
export type GradientStops = readonly [string, string, string];

export const gradients = {
  forest: [raw.lime800, "#2d6a0f", raw.lime600],
  pine:   ["#052e16", "#166534", "#16a34a"],
  moss:   ["#1a2e05", "#3f6212", raw.lime700],
  meadow: ["#14532d", "#3f6212", raw.lime500],
  ocean:  [raw.cyan700, "#0c7b95", "#14b8a6"],
  jungle: ["#134e4a", "#065f46", "#059669"],
  lagoon: ["#042f2e", "#0f766e", "#2dd4bf"],
  river:  ["#164e63", "#155e75", "#0891b2"],
  // Buttons / CTAs (web `bg-linear-90 from-primary-dark via-primary to-primary-light`)
  primaryButton: [raw.lime800, raw.lime600, raw.lime500],
} as const satisfies Record<string, GradientStops>;

// ─── Ad banners — one eco gradient per site section ──────────────
// green = marketplace, sky = stores, charcoal = services, violet = community,
// teal = blog, emerald = recycle. Mirrors web `design/ad-banner.ts`.
export type AdBannerVariant = "green" | "sky" | "charcoal" | "violet" | "teal" | "emerald";

export const adBanner: Record<
  AdBannerVariant,
  { gradient: GradientStops; diagonal?: boolean; accent: string }
> = {
  green:    { gradient: [raw.lime800, raw.lime600, raw.lime800], accent: raw.lime600 },
  sky:      { gradient: [raw.sky700, raw.sky500, raw.sky700], accent: raw.sky700 },
  charcoal: { gradient: [raw.zinc900, raw.zinc700, raw.zinc900], accent: raw.zinc800 },
  violet:   { gradient: [raw.violet800, raw.violet500, raw.violet800], accent: raw.violet700 },
  teal:     { gradient: [raw.teal800, raw.teal500, raw.teal800], accent: raw.teal700 },
  emerald:  { gradient: [raw.green700, raw.emerald600, raw.teal600], diagonal: true, accent: "#047857" },
};

// ─── Product badge tones (web `design/badge.ts`) ─────────────────
// A spectrum walk from pristine to scrap: greens for as-new, cool blues for
// honestly used, warm amber and red for wear the buyer needs to weigh.
export const conditionTone = {
  NEW:         "#047857",      // emerald-700
  LIKE_NEW:    raw.lime700,
  OPEN_BOX:    raw.teal700,
  REFURBISHED: raw.cyan700,
  GOOD:        raw.blue700,
  FAIR:        raw.amber700,
  POOR:        raw.orange700,
  FOR_PARTS:   raw.red700,
} as const;

export const infoBadgeTone = {
  EXCHANGEABLE: raw.gray800,
  OFFER:        raw.red500,
  SOLD_OUT:     raw.red900,
  // Card labels laid over the photo. Exchange (above) shares the corner with
  // the condition badge, so its charcoal stays off the condition spectrum;
  // these three only show on store / service cards, which carry no condition.
  LOW_STOCK:    raw.amber700,
  DURATION:     raw.sky700,
  CATEGORY:     raw.violet700,
} as const;

// Business card fallbacks (no cover / no logo)
export const businessTone = {
  store: {
    cover: [raw.lime800, raw.lime600] as const,
    logoBg: raw.lime50,
    logoText: raw.lime800,
  },
  provider: {
    cover: [raw.zinc900, raw.zinc700] as const,
    logoBg: raw.zinc100,
    logoText: raw.zinc800,
  },
} as const;

// Card label tones (web `frontStyles.labelTone`)
export const labelTone = {
  success: { bg: "rgba(101,163,13,0.15)", text: raw.lime800 },
  warning: { bg: raw.amber50, text: raw.amber800 },
  neutral: { bg: raw.gray100, text: raw.gray600 },
} as const;

// ─── Typography ───────────────────────────────────────────────────
export const fontFamily = {
  regular:  "Cabin_400Regular",
  medium:   "Cabin_500Medium",
  semibold: "Cabin_600SemiBold",
  bold:     "Cabin_700Bold",
} as const;

export const fontSize = {
  xs:    11,  // eyebrow labels, captions
  sm:    13,  // secondary labels, tags
  base:  15,  // body copy (default)
  lg:    17,  // large body, list items
  xl:    20,  // h4, card section heads
  "2xl": 24,  // h3
  "3xl": 30,  // hero slide titles
  "4xl": 36,  // display / splash
} as const;

export const lineHeight = {
  tight:   1.1,
  snug:    1.15,
  normal:  1.3,
  relaxed: 1.45,
  loose:   1.6,
} as const;

export const letterSpacing = {
  tight:   -0.5,  // display headings
  snug:    -0.3,
  normal:   0,
  wide:     0.3,  // label pills
  wider:    0.5,  // type badges
  widest:   0.9,  // EYEBROW LABELS (uppercase)
} as const;

// ─── Spacing (8-pt grid) ─────────────────────────────────────────
export const spacing = {
  0:    0,
  px:   1,
  0.5:  2,
  1:    4,
  1.5:  6,
  2:    8,
  2.5:  10,
  3:    12,
  3.5:  14,
  4:    16,
  5:    20,
  6:    24,
  7:    28,
  8:    32,
  9:    36,
  10:   40,
  11:   44,  // minimum tap target
  12:   48,
  14:   56,
  16:   64,
  20:   80,
  24:   96,
  28:   112,
  32:   128,
} as const;

// ─── Border radius ────────────────────────────────────────────────
export const borderRadius = {
  none:  0,
  sm:    8,    // sm buttons
  md:    10,   // inputs, md/lg buttons
  lg:    12,   // product cards
  xl:    14,   // store cards, lg buttons
  "2xl": 18,   // category cards, hero cards
  full:  9999, // pills, dots, circle avatars
} as const;

// ─── Shadows (RN shadow + elevation) ─────────────────────────────
export const shadows = {
  none: {
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  xl: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;

// ─── Icon sizes ───────────────────────────────────────────────────
export const iconSize = {
  xs:    14,
  sm:    16,  // sm buttons
  md:    18,  // md buttons (default)
  lg:    20,  // lg buttons
  xl:    24,  // general UI
  "2xl": 28,  // tab bar icons
  "3xl": 32,
} as const;

export const iconStroke = {
  default:   1.5,  // navigation, decorative
  emphasis:  2.0,  // buttons, interactive
  strong:    2.5,  // arrows, close buttons
} as const;

// ─── Button geometry ──────────────────────────────────────────────
export const button = {
  sm: { paddingVertical: 0, paddingHorizontal: 14, fontSize: fontSize.sm,  iconSize: iconSize.sm,  borderRadius: borderRadius.sm, minHeight: 32 },
  md: { paddingVertical: 0, paddingHorizontal: 20, fontSize: fontSize.base, iconSize: iconSize.md, borderRadius: borderRadius.md, minHeight: 40 },
  lg: { paddingVertical: 0, paddingHorizontal: 24, fontSize: fontSize.base, iconSize: iconSize.lg, borderRadius: borderRadius.md, minHeight: 48 },
} as const;

// ─── Input geometry ───────────────────────────────────────────────
export const input = {
  sm: { height: 36, fontSize: fontSize.xs,   iconSize: iconSize.xs, paddingHorizontal: 10 },
  md: { height: 44, fontSize: fontSize.base,  iconSize: iconSize.sm, paddingHorizontal: 12 },
  lg: { height: 56, fontSize: fontSize.lg,    iconSize: iconSize.md, paddingHorizontal: 14 },
} as const;

// ─── Animation (react-native-reanimated spring config) ───────────
export const animation = {
  pressScale:   0.96,
  pressSpring:  { stiffness: 400, damping: 17 },
  tabSpring:    { damping: 18, stiffness: 200, mass: 0.8 },
  durationFast: 180,
  durationMed:  250,
  durationSlow: 350,
} as const;

// ─── Z-index ─────────────────────────────────────────────────────
export const zIndex = {
  base:     0,
  raised:   1,
  dropdown: 10,
  sticky:   20,
  overlay:  30,
  modal:    40,
  toast:    50,
} as const;

// ─── Barrel export ────────────────────────────────────────────────
const tokens = {
  colors,
  gradients,
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing,
  spacing,
  borderRadius,
  shadows,
  iconSize,
  iconStroke,
  button,
  input,
  animation,
  zIndex,
} as const;

export default tokens;
