import useExploreLocationStore from "@/store/useExploreLocationStore";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import * as Location from "expo-location";
import useComunaDetection from "../useComunaDetection";

const mockAllowLocation = jest.fn();
const mockCanLocate = jest.fn();
const mockCurrentPosition = jest.fn();

jest.mock("expo-location", () => ({ Accuracy: { Low: 2 }, reverseGeocodeAsync: jest.fn() }));
jest.mock("@/lib/location", () => ({
  allowLocation: (...args: unknown[]) => mockAllowLocation(...args),
  canLocate: () => mockCanLocate(),
  currentPosition: (...args: unknown[]) => mockCurrentPosition(...args),
}));

const HERE = { latitude: -33.45, longitude: -70.65 };

describe("useComunaDetection", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAllowLocation.mockResolvedValue(true);
    mockCurrentPosition.mockResolvedValue(HERE);
    jest
      .mocked(Location.reverseGeocodeAsync)
      .mockResolvedValue([{ city: "Santiago", isoCountryCode: "CL" }] as never);
    useExploreLocationStore.setState({ location: null, isHydrated: true });
  });

  it("reads it by itself when nothing has to be asked", async () => {
    mockCanLocate.mockResolvedValue(true);
    await renderHook(() => useComunaDetection());
    await waitFor(() =>
      expect(useExploreLocationStore.getState().location).toEqual({
        county: "Santiago",
        countryCode: "CL",
        ...HERE,
      }),
    );
    expect(mockCurrentPosition).toHaveBeenCalledWith(expect.objectContaining({ isSilent: true }));
  });

  it("only asks when told to", async () => {
    mockCanLocate.mockResolvedValue(false);
    const { result } = await renderHook(() => useComunaDetection());
    await act(async () => undefined);
    expect(mockAllowLocation).not.toHaveBeenCalled();

    await act(async () => void (await result.current.detect()));
    expect(result.current.status).toBe("detected");
    expect(mockCurrentPosition).toHaveBeenCalledWith(expect.objectContaining({ isSilent: false }));
  });

  it("tells a refusal from a phone without a position", async () => {
    mockCanLocate.mockResolvedValue(false);
    const { result } = await renderHook(() => useComunaDetection());

    mockAllowLocation.mockResolvedValue(false);
    await act(async () => void (await result.current.detect()));
    expect(result.current.status).toBe("denied");

    mockAllowLocation.mockResolvedValue(true);
    mockCurrentPosition.mockResolvedValue(null);
    await act(async () => void (await result.current.detect()));
    expect(result.current.status).toBe("unavailable");
  });
});
