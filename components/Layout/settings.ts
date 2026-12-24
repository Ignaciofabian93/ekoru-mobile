import { Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

// The measures every screen shares: change one here and it changes everywhere.

/** From the cards to the edge of the screen. */
export const SCREEN_GUTTER = 8;

/** From the text and forms of a `PageBody` to the edge of the screen. */
export const PAGE_PADDING = 16;

/** Between cards, in horizontal and vertical containers alike. */
export const CARD_GAP = 8;

/** Two cards fill the width of the screen. */
export const CARD_WIDTH = Math.floor((width - SCREEN_GUTTER * 2 - CARD_GAP) / 2);

/** Height of the cards, and so of every horizontal container that holds them. */
export const CARD_HEIGHT = Math.round(Math.max(height * 0.4, 300));
