import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { act, renderHook } from "@testing-library/react-native";
import { AppState, type AppStateStatus } from "react-native";
import useAppLock from "../hooks/useAppLock";

const MINUTE = 60_000;
let changeTo: (state: AppStateStatus) => void;

const comeBackAfter = (ms: number) =>
  act(() => {
    changeTo("background");
    jest.setSystemTime(Date.now() + ms);
    changeTo("active");
  });

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
    changeTo = listener;
    return { remove: jest.fn() };
  });
  useAuthStore.setState({ seller: { id: "ana" } as Seller, appLockEnabled: true, isLocked: false });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it("locks after a while out of the app, and not after a short trip", async () => {
  const { result } = await renderHook(() => useAppLock());
  await comeBackAfter(MINUTE - 1);
  expect(result.current).toBe(false);
  await comeBackAfter(MINUTE);
  expect(result.current).toBe(true);
  await act(() => useAuthStore.getState().unlock());
  expect(result.current).toBe(false);
});

it("ignores what only covers the app for a moment", async () => {
  const { result } = await renderHook(() => useAppLock());
  await act(() => {
    changeTo("inactive");
    changeTo("active");
  });
  expect(result.current).toBe(false);
});

it("never locks without the setting, or with nobody signed in", async () => {
  const { result } = await renderHook(() => useAppLock());
  await act(() => useAuthStore.setState({ appLockEnabled: false }));
  await comeBackAfter(MINUTE);
  expect(result.current).toBe(false);
  await act(() => useAuthStore.setState({ appLockEnabled: true, seller: null }));
  await comeBackAfter(MINUTE);
  expect(result.current).toBe(false);
});
