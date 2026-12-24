import refreshAccount from "@/lib/refreshAccount";
import { renderHook } from "@testing-library/react-native";
import { AppState, type AppStateStatus } from "react-native";
import useAccountRefresh from "../hooks/useAccountRefresh";

jest.mock("@/lib/refreshAccount", () => ({ __esModule: true, default: jest.fn() }));

it("refreshes when the app opens and when it comes back, not after a passing cover", async () => {
  let changeTo: (state: AppStateStatus) => void = () => {};
  jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
    changeTo = listener;
    return { remove: jest.fn() };
  });
  await renderHook(() => useAccountRefresh());
  expect(refreshAccount).toHaveBeenCalledTimes(1);
  changeTo("inactive");
  changeTo("active");
  expect(refreshAccount).toHaveBeenCalledTimes(1);
  changeTo("background");
  changeTo("active");
  expect(refreshAccount).toHaveBeenCalledTimes(2);
});
