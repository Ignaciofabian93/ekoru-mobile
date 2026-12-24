import { act, renderHook, waitFor } from "@testing-library/react-native";
import { AppState, type AppStateStatus } from "react-native";
import useRecyclePoints from "../hooks/useRecyclePoints";

const mockAllowLocation = jest.fn();
const mockCanLocate = jest.fn();
const mockCurrentPosition = jest.fn();
const mockFetchPoints = jest.fn();

jest.mock("expo-location", () => ({ Accuracy: { Balanced: 3 } }));
jest.mock("@/lib/location", () => ({
  allowLocation: (...args: unknown[]) => mockAllowLocation(...args),
  canLocate: () => mockCanLocate(),
  currentPosition: (...args: unknown[]) => mockCurrentPosition(...args),
}));
jest.mock("../api/fetchRecyclePoints", () => ({
  fetchRecyclePoints: (...args: unknown[]) => mockFetchPoints(...args),
}));

// Jest has no idle time of its own.
globalThis.requestIdleCallback = (run) => Number(setTimeout(run, 0));
globalThis.cancelIdleCallback = (id) => clearTimeout(id);

const HERE = { latitude: -33.45, longitude: -70.65 };

describe("useRecyclePoints", () => {
  let changeTo: (state: AppStateStatus) => void;

  beforeEach(() => {
    jest.resetAllMocks();
    mockAllowLocation.mockResolvedValue(true);
    mockCurrentPosition.mockResolvedValue(HERE);
    mockFetchPoints.mockResolvedValue([{ id: "1", coordinate: HERE, materials: [] }]);
    jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
      changeTo = listener as typeof changeTo;
      return { remove: () => undefined } as never;
    });
  });

  it("loads the points around the phone", async () => {
    const { result } = await renderHook(() => useRecyclePoints());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.points).toHaveLength(1);
    expect(mockAllowLocation).toHaveBeenCalledWith({ orSettings: false });
  });

  it("leads to the settings on trying again, and loads once back with the permission", async () => {
    mockAllowLocation.mockResolvedValue(false);
    const { result } = await renderHook(() => useRecyclePoints());
    await waitFor(() => expect(result.current.status).toBe("denied"));

    await act(() => result.current.retry());
    await waitFor(() => expect(mockAllowLocation).toHaveBeenLastCalledWith({ orSettings: true }));
    await waitFor(() => expect(result.current.status).toBe("denied"));

    mockAllowLocation.mockResolvedValue(true);
    mockCanLocate.mockResolvedValue(true);
    await act(async () => changeTo("active"));
    await waitFor(() => expect(result.current.status).toBe("ready"));
  });

  it("says so when the phone has no position, instead of waiting forever", async () => {
    mockCurrentPosition.mockResolvedValue(null);
    const { result } = await renderHook(() => useRecyclePoints());
    await waitFor(() => expect(result.current.status).toBe("unavailable"));
    expect(mockFetchPoints).not.toHaveBeenCalled();

    // Still off on coming back: asking again would open the phone's dialog in a loop
    mockCanLocate.mockResolvedValue(false);
    await act(async () => changeTo("active"));
    expect(mockCurrentPosition).toHaveBeenCalledTimes(1);

    mockCanLocate.mockResolvedValue(true);
    mockCurrentPosition.mockResolvedValue(HERE);
    await act(async () => changeTo("active"));
    await waitFor(() => expect(result.current.status).toBe("ready"));
  });
});
