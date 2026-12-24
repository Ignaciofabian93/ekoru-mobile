// Single source for every design value: tailwind.config.js reads this file.

// ─── Color primitives ─────────────────────────────────────────────
const raw = {
  lime50: "#f7fee7",
  lime200: "#d9f99d",
  lime300: "#bef264",
  lime400: "#a3e635",
  lime500: "#84cc16",
  lime600: "#65a30d",
  lime700: "#4d7c0f",
  lime800: "#365314",

  cyan300: "#67e8f9",
  cyan400: "#22d3ee",
  cyan700: "#0e7490",

  amber400: "#fbbf24",
  amber500: "#f59e0b",

  red400: "#f87171",
  red500: "#ef4444",
  red600: "#dc2626",
  red700: "#b91c1c",
  red900: "#7f1d1d",
  green500: "#22c55e",
  yellow500: "#eab308",
  blue500: "#3b82f6",

  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray300: "#d1d5db",
  gray400: "#9ca3af",
  gray600: "#4b5563",
  gray800: "#1f2937",

  slate900: "#0f172a",

  sky500: "#0ea5e9",
  sky700: "#0369a1",

  zinc700: "#3f3f46",
  zinc800: "#27272a",
  zinc900: "#18181b",

  teal500: "#14b8a6",
  teal700: "#0f766e",
  teal800: "#115e59",

  emerald600: "#059669",
  green700: "#15803d",

  amber700: "#b45309",

  // Nature palette — light/dark pairs for header gradients
  violet200: "#ddd6fe",
  violet700: "#6d28d9",

  teal200: "#99f6e4",
  teal600: "#0d9488",

  emerald200: "#bbf7d0",
  emerald700: "#15803d",

  orange200: "#fed7aa",
  orange700: "#c2410c",

  blue200: "#bfdbfe",
  blue700: "#1d4ed8",

  rose200: "#fecdd3",
  rose700: "#be123c",

  white: "#ffffff",
} as const;

// ─── Color tokens (semantic) ──────────────────────────────────────
export const colors = {
  // Brand — primary (Lime)
  primary: raw.lime600,
  primaryHover: raw.lime400,
  primaryActive: raw.lime700,
  primaryDark: raw.lime800,
  primaryLight: raw.lime500,
  primaryLightBg: raw.lime50,
  navbar: raw.lime200,
  navbarHover: raw.lime300,
  navbarDark: raw.lime800,

  // Brand — secondary (Cyan)
  secondary: raw.cyan400,
  secondaryDark: raw.cyan700,
  secondaryHover: raw.cyan300,

  // Brand — accent (Amber)
  accent: raw.amber500,
  accentHover: raw.amber400,

  // Feedback
  danger: raw.red500,
  dangerHover: raw.red400,
  dangerDark: raw.red600,
  success: raw.green500,
  warning: raw.yellow500,
  info: raw.blue500,

  // Backgrounds
  background: "#f5f6f1",
  backgroundSecondary: raw.gray50,
  backgroundTertiary: raw.gray100,

  // Surfaces
  surface: "#ffffff",
  surfaceHover: raw.gray50,
  surfaceActive: raw.gray100,

  // Foreground / Text
  foreground: raw.gray800,
  foregroundSecondary: raw.gray600,
  foregroundTertiary: raw.gray400,
  foregroundMuted: raw.gray300,
  onPrimary: "#ffffff",

  // Borders
  border: "#a8a8a8",
  borderLight: raw.gray100,
  borderStrong: raw.gray300,
  borderFocus: raw.lime500,

  // Nature — header gradient pairs (use as [light, dark, light])
  naturePurpleLight: raw.violet200,
  naturePurpleDark: raw.violet700,

  natureTealLight: raw.teal200,
  natureTealDark: raw.teal600,

  natureSageLight: raw.emerald200,
  natureSageDark: raw.emerald700,

  natureCoralLight: raw.orange200,
  natureCoralDark: raw.orange700,

  natureOceanLight: raw.blue200,
  natureOceanDark: raw.blue700,

  natureRoseLight: raw.rose200,
  natureRoseDark: raw.rose700,

  // Inputs
  inputBg: "#ffffff",
  inputBorder: raw.gray300,
  inputBorderHover: raw.gray400,
  inputBorderFocus: raw.lime500,
  inputText: raw.gray800,
  inputPlaceholder: raw.gray400,
  inputDisabled: raw.gray100,

  // The strip behind the system status bar (light icons go on top).
  statusBar: raw.slate900,

  white: raw.white,
} as const;

// ─── Gradients (dark → light, white text on top) ──────────────────
export type GradientStops = readonly [string, string, string];

export const gradients = {
  forest: [raw.lime800, "#2d6a0f", raw.lime600],
  moss: ["#1a2e05", "#3f6212", raw.lime700],
  meadow: ["#14532d", "#3f6212", raw.lime500],
  ocean: [raw.cyan700, "#0c7b95", "#14b8a6"],
  jungle: ["#134e4a", "#065f46", "#059669"],
  river: ["#164e63", "#155e75", "#0891b2"],
  primaryButton: [raw.lime800, raw.lime600, raw.lime500],
} as const satisfies Record<string, GradientStops>;

// ─── Ad banners, one gradient per site section ───────────────────
export type AdBannerVariant = "green" | "sky" | "charcoal" | "teal" | "emerald";

export const adBanner: Record<
  AdBannerVariant,
  { gradient: GradientStops; diagonal?: boolean; accent: string }
> = {
  green: { gradient: [raw.lime800, raw.lime600, raw.lime800], accent: raw.lime600 },
  sky: { gradient: [raw.sky700, raw.sky500, raw.sky700], accent: raw.sky700 },
  charcoal: { gradient: [raw.zinc900, raw.zinc700, raw.zinc900], accent: raw.zinc800 },
  teal: { gradient: [raw.teal800, raw.teal500, raw.teal800], accent: raw.teal700 },
  emerald: { gradient: [raw.green700, raw.emerald600, raw.teal600], diagonal: true, accent: "#047857" },
};

// ─── Soft gradient tones (each one holds white text) ─────────────
export const tones = {
  sage: raw.green700, // default
  emerald: "#047857",
  lime: raw.lime700,
  teal: raw.teal700,
  cyan: raw.cyan700,
  sky: raw.sky700,
  blue: raw.blue700,
  violet: raw.violet700,
  amber: raw.amber700,
  orange: raw.orange700,
  rose: raw.rose700,
  red: raw.red700,
  scarlet: raw.red500,
  wine: raw.red900,
  slate: raw.gray800,
  gray: raw.gray600,
} as const;

export type Tone = keyof typeof tones;

// Pristine (greens) → used (blues) → worn (amber, red).
export const conditionTone = {
  NEW: "emerald",
  LIKE_NEW: "lime",
  OPEN_BOX: "teal",
  REFURBISHED: "cyan",
  GOOD: "blue",
  FAIR: "amber",
  POOR: "orange",
  FOR_PARTS: "red",
} as const satisfies Record<string, Tone>;

export const infoBadgeTone = {
  EXCHANGEABLE: "slate",
  OFFER: "scarlet",
  SOLD_OUT: "wine",
  LOW_STOCK: "amber",
  DURATION: "sky",
  CATEGORY: "violet",
} as const satisfies Record<string, Tone>;

// Business cards with no cover or no logo.
export const businessTone = {
  store: { cover: [raw.lime800, raw.lime600], logo: "lime" },
  provider: { cover: [raw.zinc900, raw.zinc700], logo: "slate" },
} as const satisfies Record<string, { cover: readonly [string, string]; logo: Tone }>;

// ─── Typography ───────────────────────────────────────────────────
export const fontFamily = {
  regular: "Cabin_400Regular",
  medium: "Cabin_500Medium",
  semibold: "Cabin_600SemiBold",
  bold: "Cabin_700Bold",
} as const;

export const fontSize = {
  xs: 11, // eyebrow labels, captions
  sm: 13, // secondary labels, tags
  base: 15, // body copy (default)
  lg: 17, // large body, list items
  xl: 20, // h4, card section heads
  "2xl": 24, // h3
  "3xl": 30, // hero slide titles
  "4xl": 36, // display / splash
} as const;

export const letterSpacing = {
  tighter: -0.5, // display headings
  tight: -0.3,
  normal: 0,
  wide: 0.3, // label pills
  wider: 0.5, // type badges
  widest: 0.9, // EYEBROW LABELS (uppercase)
} as const;

// ─── Border radius ────────────────────────────────────────────────
export const borderRadius = {
  none: 0,
  sm: 8, // sm buttons
  md: 10, // inputs, md/lg buttons
  lg: 12, // product cards
  xl: 14, // store cards, lg buttons
  "2xl": 18, // category cards, hero cards
  "3xl": 24, // sheets, dialogs
  full: 9999, // pills, dots, circle avatars
} as const;

// ─── Shadows (straight down, black) ───────────────────────────────
export const shadows = {
  none: { y: 0, blur: 0, opacity: 0, elevation: 0 },
  sm: { y: 1, blur: 4, opacity: 0.08, elevation: 2 },
  md: { y: 2, blur: 4, opacity: 0.1, elevation: 3 },
  lg: { y: 4, blur: 10, opacity: 0.18, elevation: 5 },
  xl: { y: 8, blur: 24, opacity: 0.12, elevation: 8 },
} as const;

// ─── Icon sizes ───────────────────────────────────────────────────
export const iconSize = {
  xs: 14,
  sm: 16, // sm buttons
  md: 18, // md buttons (default)
  lg: 20, // lg buttons
  xl: 24, // general UI
} as const;
