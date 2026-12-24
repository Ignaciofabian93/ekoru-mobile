import { act, renderHook } from "@testing-library/react-native";
import { DeviceEventEmitter, Platform } from "react-native";
import useKeyboardHeight from "../useKeyboardHeight";
import useKeyboardPadding from "../useKeyboardPadding";

const send = (name: string, height: number) =>
  act(() => DeviceEventEmitter.emit(name, { endCoordinates: { height } }));

const useBoth = () => ({ height: useKeyboardHeight(), padding: useKeyboardPadding() });

describe("useKeyboardHeight", () => {
  afterEach(() => jest.restoreAllMocks());

  it("follows the keyboard on Android, where forms make room for it", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const { result, unmount } = await renderHook(useBoth);
    expect(result.current).toEqual({ height: 0, padding: 0 });

    await send("keyboardDidShow", 276);
    expect(result.current).toEqual({ height: 276, padding: 276 });

    await send("keyboardDidHide", 0);
    expect(result.current).toEqual({ height: 0, padding: 0 });

    const listeners = DeviceEventEmitter.listenerCount("keyboardDidShow");
    await unmount();
    expect(DeviceEventEmitter.listenerCount("keyboardDidShow")).toBe(listeners - 2);
  });

  it("follows it on iOS, where forms adjust by themselves", async () => {
    jest.replaceProperty(Platform, "OS", "ios");
    const { result } = await renderHook(useBoth);
    await send("keyboardWillShow", 336);
    expect(result.current).toEqual({ height: 336, padding: 0 });
  });
});
