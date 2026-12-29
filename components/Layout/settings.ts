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

export const BUSINESS_CARD_WIDTH = Math.floor((width - SCREEN_GUTTER * 2 - CARD_GAP) / 1.4);

export const BUSINESS_CARD_MAX_WIDTH = 450;

export const BUSINESS_CARD_HEIGHT = Math.round(Math.max(height * 0.4, 300));

/** The floating bar of the tabs, and the air left under it. */
export const TAB_BAR_HEIGHT = 56;

export const TAB_BAR_GAP = 8;

export const TAB_BAR_RADIUS = TAB_BAR_HEIGHT / 4;
