import * as Location from "expo-location";
import { Linking } from "react-native";
import { allowLocation, canLocate, currentPosition } from "./location";

jest.mock("expo-location", () => ({
  Accuracy: { Low: 2 },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  enableNetworkProviderAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

const native = jest.mocked(Location);
const HOME = { latitude: -33.45, longitude: -70.65 };
const WORK = { latitude: -33.42, longitude: -70.6 };
const MINUTE = 60_000;

describe("allowLocation", () => {
  let openSettings: jest.SpyInstance;
  const permission = (granted: boolean, canAskAgain: boolean) =>
    native.getForegroundPermissionsAsync.mockResolvedValue({ granted, canAskAgain } as never);

  beforeEach(() => {
    jest.clearAllMocks();
    openSettings = jest.spyOn(Linking, "openSettings").mockResolvedValue();
  });

  it("only asks while the phone still lets it", async () => {
    permission(true, true);
    await expect(allowLocation()).resolves.toBe(true);
    expect(native.requestForegroundPermissionsAsync).not.toHaveBeenCalled();

    permission(false, true);
    native.requestForegroundPermissionsAsync.mockResolvedValue({
      granted: false,
      canAskAgain: false,
    } as never);
    await expect(allowLocation({ orSettings: true })).resolves.toBe(false);
    // They have just said no: the settings can wait until they ask for it
    expect(openSettings).not.toHaveBeenCalled();
  });

  it("opens the phone's settings after two refusals, if told to", async () => {
    permission(false, false);
    await expect(allowLocation()).resolves.toBe(false);
    expect(openSettings).not.toHaveBeenCalled();

    await expect(allowLocation({ orSettings: true })).resolves.toBe(false);
    expect(openSettings).toHaveBeenCalledTimes(1);
    expect(native.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });
});

describe("canLocate", () => {
  it("needs both the permission and the phone's location turned on", async () => {
    native.getForegroundPermissionsAsync.mockResolvedValue({ granted: true } as never);
    native.hasServicesEnabledAsync.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    await expect(canLocate()).resolves.toBe(true);
    await expect(canLocate()).resolves.toBe(false);

    native.getForegroundPermissionsAsync.mockResolvedValue({ granted: false } as never);
    await expect(canLocate()).resolves.toBe(false);
  });
});

describe("currentPosition", () => {
  const taken = (coords: typeof HOME, age: number) =>
    ({ coords, timestamp: Date.now() - age }) as unknown as Location.LocationObject;
  const never = new Promise<never>(() => undefined);
  const locate = (isSilent?: boolean) =>
    currentPosition({ accuracy: Location.Accuracy.Low, maxAge: 2 * MINUTE, isSilent });

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers();
    native.enableNetworkProviderAsync.mockResolvedValue();
    native.getLastKnownPositionAsync.mockResolvedValue(null);
  });
  afterEach(() => jest.useRealTimers());

  it("takes a recent position without asking for a new one", async () => {
    native.getLastKnownPositionAsync.mockResolvedValue(taken(HOME, MINUTE));
    await expect(locate()).resolves.toEqual(HOME);
    expect(native.enableNetworkProviderAsync).not.toHaveBeenCalled();
    expect(native.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it("prefers a new position to an old one, but only waits a moment for it", async () => {
    native.getLastKnownPositionAsync.mockResolvedValue(taken(HOME, 30 * MINUTE));
    native.getCurrentPositionAsync.mockResolvedValueOnce(taken(WORK, 0)).mockReturnValueOnce(never);
    await expect(locate()).resolves.toEqual(WORK);

    const position = locate();
    await jest.advanceTimersByTimeAsync(5_000);
    await expect(position).resolves.toEqual(HOME);
  });

  it("doesn't count the time spent on the phone's dialog, and goes on after a no", async () => {
    native.enableNetworkProviderAsync.mockReturnValue(
      new Promise((_resolve, reject) => setTimeout(() => reject(new Error("no thanks")), MINUTE)),
    );
    native.getCurrentPositionAsync.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(taken(WORK, 0)), 10_000)),
    );
    const position = locate();
    await jest.advanceTimersByTimeAsync(MINUTE + 10_000);
    await expect(position).resolves.toEqual(WORK);
  });

  it("opens no dialog in silence", async () => {
    native.getCurrentPositionAsync.mockResolvedValue(taken(WORK, 0));
    await expect(locate(true)).resolves.toEqual(WORK);
    expect(native.enableNetworkProviderAsync).not.toHaveBeenCalled();
    // Without this, asking for the position opens it by itself
    expect(native.getCurrentPositionAsync).toHaveBeenCalledWith(
      expect.objectContaining({ mayShowUserSettingsDialog: false }),
    );
  });

  it("answers nothing when the phone has no position to give", async () => {
    native.getLastKnownPositionAsync.mockRejectedValue(new Error("off"));
    native.getCurrentPositionAsync.mockRejectedValue(new Error("off"));
    await expect(locate()).resolves.toBeNull();

    native.getCurrentPositionAsync.mockReturnValue(never);
    const position = locate();
    await jest.advanceTimersByTimeAsync(15_000);
    await expect(position).resolves.toBeNull();
  });
});
