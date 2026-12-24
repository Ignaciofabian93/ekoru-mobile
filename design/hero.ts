import { useWindowDimensions } from "react-native";

const WIDTH_RATIO = 0.98;
const HEIGHT_RATIO = 0.3;
const MIN_HEIGHT = 240;
/** How much of the growth of large text the height follows. */
const TEXT_RATIO = 0.3;

/** Frame of the hero a page opens with, wallpaper or carousel. */
export const heroFrameClass = "mt-2 self-center overflow-hidden rounded-lg";

export function useHeroSize() {
  const { width, height, fontScale } = useWindowDimensions();
  const growth = 1 + Math.max(0, fontScale - 1) * TEXT_RATIO;
  return {
    width: Math.round(width * WIDTH_RATIO),
    height: Math.round(Math.max(MIN_HEIGHT, height * HEIGHT_RATIO) * growth),
  };
}
