const { colors, fontFamily, fontSize, letterSpacing, borderRadius, shadows } = require("./design/tokens");

const kebab = (key) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const mapValues = (scale, fn) =>
  Object.fromEntries(Object.entries(scale).map(([key, value]) => [key, fn(value)]));
const px = (scale) => mapValues(scale, (value) => `${value}px`);
const range = (max, step, fn) =>
  Object.fromEntries(Array.from({ length: max / step + 1 }, (_, i) => [i * step, fn(i * step)]));

// The web runs Tailwind v4, where any step is valid: `w-55`, `leading-4.5`, `bg-white/7`.
const steps = range(120, 0.25, (n) => `${n * 4}px`);
const fractions = Object.fromEntries(
  [2, 3, 4, 5, 6, 10].flatMap((d) =>
    Array.from({ length: d - 1 }, (_, i) => [`${i + 1}/${d}`, `${((i + 1) / d) * 100}%`]),
  ),
);

// Android fades a shadow's colour on its own: anything but solid black can't be seen there.
const shadowOpacity = (opacity) => (process.env.NATIVEWIND_OS === "android" ? 1 : opacity);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./{app,components,constants,design,features,hooks,utils}/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    // Cabin ships one file per weight, so `font-bold` picks a family here and a weight on the web.
    fontWeight: {},
    extend: {
      spacing: steps,
      width: fractions,
      height: fractions,
      minWidth: fractions,
      minHeight: fractions,
      maxWidth: fractions,
      maxHeight: fractions,
      lineHeight: steps,
      opacity: range(100, 1, (n) => String(n / 100)),
      zIndex: range(50, 1, String),
      // Same names as the web theme: `colors.primaryDark` → `bg-primary-dark`.
      colors: Object.fromEntries(Object.entries(colors).map(([key, value]) => [kebab(key), value])),
      fontFamily: { sans: fontFamily.regular, normal: fontFamily.regular, ...fontFamily },
      fontSize: px(fontSize),
      letterSpacing: px(letterSpacing),
      borderRadius: px(borderRadius),
      boxShadow: mapValues(shadows, (s) => `0 ${s.y}px ${s.blur}px rgba(0,0,0,${shadowOpacity(s.opacity)})`),
      elevation: mapValues(shadows, (s) => String(s.elevation)),
    },
  },
  plugins: [],
};
