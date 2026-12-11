import { borderRadius, colors } from "@/design/tokens";
import { StyleSheet } from "react-native";

/**
 * Shared skin of the product cards — mirrors the web app's
 * `components/ProductCards/styles.ts`: a white, softly shadowed card with a
 * hairline slate border and 18px corners.
 */
export const cardStyles = StyleSheet.create({
  face: {
    backfaceVisibility: "hidden",
    borderRadius: borderRadius["2xl"],
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    // web: shadow-md shadow-slate-900/20
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  clip: {
    borderRadius: borderRadius["2xl"] - 1,
    overflow: "hidden",
  },
  fill: {
    flex: 1,
  },
  roundButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  eyebrow: {
    textTransform: "uppercase",
    letterSpacing: 0.9,
  },
});
