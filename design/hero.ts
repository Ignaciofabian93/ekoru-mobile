import { useWindowDimensions } from "react-native";

const WIDTH_RATIO = 0.98;
const HEIGHT_RATIO = 0.3;
const MIN_HEIGHT = 240;
/** How much of the growth of large text the height follows. */
const TEXT_RATIO = 0.3;
/** Covers say less than the carousel: at its full height they look empty. */
const COVER_RATIO = 0.8;

/** Frame of what a page opens with: carousel, wallpaper or cover. */
export const heroFrameClass = "mt-2 self-center overflow-hidden rounded-lg";

/** About the shape of a cover on a phone, for the crop of the photos that fill it. */
export const COVER_ASPECT: [number, number] = [16, 9];

/** Size of the home carousel and of the wallpapers. */
export function useHeroSize() {
  const { width, height, fontScale } = useWindowDimensions();
  const growth = 1 + Math.max(0, fontScale - 1) * TEXT_RATIO;
  return {
    width: Math.round(width * WIDTH_RATIO),
    height: Math.round(Math.max(MIN_HEIGHT, height * HEIGHT_RATIO) * growth),
  };
}

/** Size of the covers: as wide as the carousel, and a bit shorter. */
export function useCoverSize() {
  const { width, height } = useHeroSize();
  return { width, height: Math.round(height * COVER_RATIO) };
}
