import * as Location from "expo-location";
import { Linking } from "react-native";

interface Position {
  latitude: number;
  longitude: number;
}

interface PositionOptions {
  accuracy: Location.Accuracy;
  /** A position this recent (ms) is as good as a new one, and it comes at once. */
  maxAge: number;
  /** Doesn't offer to turn the phone's location on. */
  isSilent?: boolean;
}

/** Indoors a new position may never come; with an older one to fall back on, the wait is short. */
const TIMEOUT_MS = 15_000;
const SHORT_TIMEOUT_MS = 5_000;

/** Whether the position can be read now, without asking for anything. */
export async function canLocate(): Promise<boolean> {
  const { granted } = await Location.getForegroundPermissionsAsync();
  return granted && (await Location.hasServicesEnabledAsync());
}

/** Asks for the location. Once the phone no longer lets the app ask, `orSettings` opens its settings. */
export async function allowLocation({ orSettings = false } = {}): Promise<boolean> {
  const { granted, canAskAgain } = await Location.getForegroundPermissionsAsync();
  if (granted) return true;
  if (canAskAgain) return (await Location.requestForegroundPermissionsAsync()).granted;
  if (orSettings) await Linking.openSettings();
  return false;
}

const lastPosition = () => Location.getLastKnownPositionAsync().catch(() => null);

const newPosition = (accuracy: Location.Accuracy, timeout: number) =>
  Promise.race([
    Location.getCurrentPositionAsync({ accuracy, mayShowUserSettingsDialog: false }),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), timeout)),
  ]).catch(() => null);

/** Where the phone is: a recent position, else a new one, else the last it had. */
export async function currentPosition({
  accuracy,
  maxAge,
  isSilent = false,
}: PositionOptions): Promise<Position | null> {
  const last = await lastPosition();
  let position = last && Date.now() - last.timestamp <= maxAge ? last : null;
  if (!position) {
    // Android's dialog goes before the wait, so answering takes no time from it; after a "no" there is still the GPS
    if (!isSilent) await Location.enableNetworkProviderAsync().catch(() => undefined);
    position = (await newPosition(accuracy, last ? SHORT_TIMEOUT_MS : TIMEOUT_MS)) ?? (await lastPosition());
  }
  return position && { latitude: position.coords.latitude, longitude: position.coords.longitude };
}
