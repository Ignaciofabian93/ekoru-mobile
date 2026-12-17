import { useWindowDimensions, type ViewStyle } from "react-native";
import { borderRadius } from "./tokens";

export const HERO_WIDTH_RATIO = 0.98;
export const HERO_MIN_HEIGHT = 240;
export const HERO_HEIGHT_RATIO = 0.3;

export const heroFrameStyle: ViewStyle = {
  width: `${HERO_WIDTH_RATIO * 100}%`,
  alignSelf: "center",
  marginTop: 8,
  borderRadius: borderRadius.lg,
  overflow: "hidden",
};

export function useHeroSize() {
  const { width, height } = useWindowDimensions();
  return {
    width: Math.round(width * HERO_WIDTH_RATIO),
    height: Math.max(HERO_MIN_HEIGHT, Math.round(height * HERO_HEIGHT_RATIO)),
  };
}
