import type { ViewSource } from "./track";

type Screen = { path: string; segments: readonly string[] };

/** The last two screens shown: the path tells two products apart, the segments say what kind of screen it was. */
const history: { current: Screen | null; previous: Screen | null } = {
  current: null,
  previous: null,
};

export function recordScreen(screen: Screen): void {
  if (screen.path === history.current?.path) return;
  history.previous = history.current;
  history.current = screen;
}

/** Where the user was before `path`, which the tracker may not have recorded yet. */
export function viewSourceFor(path: string): ViewSource {
  const before = history.current?.path === path ? history.previous : history.current;
  return sourceOf(before?.segments ?? null);
}

export function sourceOf(segments: readonly string[] | null): ViewSource {
  if (segments === null) return "EXTERNAL";
  const [first, second] = segments;
  if (first === "(tabs)" && (second === undefined || second === "index")) return "HOME";
  if (first === "(search)") return "SEARCH";
  if (first === "(marketplace)" || first === "(stores)" || first === "(services)") {
    return "CATALOG";
  }
  if (first === "seller") return "SELLER";
  if (first === "product" || first === "store-product" || first === "service") return "ITEM";
  return "OTHER";
}
