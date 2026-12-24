import { AppState, type AppStateStatus } from "react-native";
import { openBrowser } from "./browser";

const mockOpen = jest.fn();
jest.mock("expo-web-browser", () => ({
  openBrowserAsync: (...args: unknown[]) => mockOpen(...args),
  WebBrowserResultType: { CANCEL: "cancel", OPENED: "opened" },
}));

const listeners = new Set<(state: AppStateStatus) => void>();
const changeTo = (state: AppStateStatus) => [...listeners].forEach((listener) => listener(state));

/** Lets every pending promise run. */
const settle = () => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => {
  listeners.clear();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
    listeners.add(listener as (state: AppStateStatus) => void);
    return { remove: () => listeners.delete(listener as (state: AppStateStatus) => void) } as never;
  });
});

it("is done when iOS says the page was closed", async () => {
  mockOpen.mockResolvedValue({ type: "cancel" });
  await openBrowser("https://pay.test");
  expect(mockOpen).toHaveBeenCalledWith("https://pay.test", { showTitle: true });
  expect(listeners.size).toBe(0);
});

it("waits on Android until the person is back in the app", async () => {
  mockOpen.mockResolvedValue({ type: "opened" });
  const onBack = jest.fn();
  void openBrowser("https://pay.test").then(onBack);

  await settle();
  changeTo("background");
  await settle();
  expect(onBack).not.toHaveBeenCalled();

  changeTo("active");
  await settle();
  expect(onBack).toHaveBeenCalledTimes(1);
  expect(listeners.size).toBe(0);
});
