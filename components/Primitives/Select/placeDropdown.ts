/** Where the field sits on the screen; the list hangs from it. */
export interface SelectAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DropdownContent {
  count: number;
  hasSearch: boolean;
}

/** The screen's height, what its bars take at each end, and the keyboard while it is open. */
interface DropdownScreen {
  height: number;
  top: number;
  bottom: number;
  keyboard: number;
}

const GAP = 8;
const MAX_HEIGHT = 320;
const ROW_HEIGHT = 50;
const SEARCH_HEIGHT = 44;

/** Under its field, or above it if there is more room there. The keyboard pushes it up. */
export function placeDropdown(
  anchor: SelectAnchor,
  { count, hasSearch }: DropdownContent,
  screen: DropdownScreen,
): { top: number; maxHeight: number } {
  const height = Math.min(MAX_HEIGHT, Math.max(count, 1) * ROW_HEIGHT + (hasSearch ? SEARCH_HEIGHT : 0));
  const start = screen.top + GAP;
  const end = screen.height - screen.bottom - GAP;

  const below = anchor.y + anchor.height + GAP;
  const above = anchor.y - GAP;
  const isBelow = end - below >= Math.min(height, above - start);
  const room = isBelow ? Math.min(MAX_HEIGHT, end - below) : Math.min(height, above - start);

  const resting = isBelow ? below : above - room;
  const visibleEnd = end - screen.keyboard;
  const top = Math.max(start, Math.min(resting, visibleEnd - Math.min(height, room)));
  return { top, maxHeight: Math.min(room, visibleEnd - top) };
}
