import { renderHook } from "@testing-library/react-native";
import { BackHandler } from "react-native";
import useBackHandler from "../useBackHandler";

describe("useBackHandler", () => {
  type Listener = Parameters<typeof BackHandler.addEventListener>[1];
  const listeners = new Set<Listener>();
  const pressBack = () => [...listeners].some((listener) => listener({} as Parameters<Listener>[0]));

  beforeEach(() => {
    listeners.clear();
    jest.spyOn(BackHandler, "addEventListener").mockImplementation((_event, listener) => {
      listeners.add(listener);
      return { remove: () => listeners.delete(listener) };
    });
  });

  it("takes Android's Back only while it is active", async () => {
    const onBack = jest.fn();
    const { rerender, unmount } = await renderHook(
      ({ isActive }: { isActive: boolean }) => useBackHandler(isActive, onBack),
      { initialProps: { isActive: false } },
    );
    expect(pressBack()).toBe(false);

    await rerender({ isActive: true });
    expect(pressBack()).toBe(true);
    expect(onBack).toHaveBeenCalledTimes(1);

    await unmount();
    expect(pressBack()).toBe(false);
  });
});
