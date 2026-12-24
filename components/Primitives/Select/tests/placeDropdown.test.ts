import { placeDropdown } from "../placeDropdown";

const screen = { height: 850, top: 40, bottom: 24, keyboard: 0 };
const fieldAt = (y: number) => ({ x: 16, y, width: 300, height: 44 });

describe("placeDropdown", () => {
  it("hangs from its field when there is room", () => {
    expect(placeDropdown(fieldAt(350), { count: 40, hasSearch: true }, screen)).toEqual({
      top: 402,
      maxHeight: 320,
    });
  });

  it("opens above its field at the end of the screen", () => {
    const { top, maxHeight } = placeDropdown(fieldAt(740), { count: 4, hasSearch: false }, screen);
    expect(maxHeight).toBe(200);
    expect(top + maxHeight).toBe(732);
  });

  it("takes the room there is on a small screen", () => {
    const small = { height: 480, top: 24, bottom: 0, keyboard: 0 };
    expect(placeDropdown(fieldAt(200), { count: 40, hasSearch: true }, small)).toEqual({
      top: 252,
      maxHeight: 220,
    });
  });

  it.each([60, 150, 250, 350, 450, 550, 750])("stays whole over the keyboard with its field at %s", (y) => {
    const content = { count: 40, hasSearch: true };
    const { maxHeight } = placeDropdown(fieldAt(y), content, screen);
    const pushed = placeDropdown(fieldAt(y), content, { ...screen, keyboard: 290 });
    expect(pushed.maxHeight).toBe(maxHeight);
    expect(pushed.top).toBeGreaterThanOrEqual(screen.top);
    expect(pushed.top + pushed.maxHeight).toBeLessThanOrEqual(850 - 24 - 290);
  });

  it("moves a short list no more than it needs", () => {
    const content = { count: 2, hasSearch: true };
    const { top } = placeDropdown(fieldAt(350), content, { ...screen, keyboard: 290 });
    expect(top + 144).toBe(850 - 24 - 290 - 8);
  });

  it("leaves room to say that nothing matches", () => {
    expect(placeDropdown(fieldAt(740), { count: 0, hasSearch: false }, screen).maxHeight).toBe(50);
  });
});
