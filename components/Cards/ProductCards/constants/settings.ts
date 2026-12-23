import { Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const CARD_WIDTH = width * 0.47; // 47% of screen width
export const CARD_HEIGHT = height * 0.4;

export const CARD_ASPECT_RATIO = CARD_WIDTH / CARD_HEIGHT;
export const FLIP_DURATION = 300;
export const CARD_RAIL_GAP = 8;
export const CARD_RAIL_EDGE = 4;
