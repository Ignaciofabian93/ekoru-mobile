import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";
import { Linking } from "react-native";

import useExploreLocationStore from "@/store/useExploreLocationStore";

/**
 * Where an explicit "use my location" request stands (web `useComunaDetection`).
 * Background detection never reports here: it is invisible unless it succeeds.
 */
export type ComunaDetectionStatus =
  | "idle"
  | "locating"
  | "detected"
  | "denied"
  /** Permission is fine but the device gave no position (location off, timeout). */
  | "unavailable"
  /** We had a position but couldn't name its comuna. */
  | "error";

type Outcome =
  | { county: string; latitude: number; longitude: number }
  | { error: "denied"; blocked: boolean }
  | { error: "unavailable" | "error" };

/** A comuna is kilometres wide: a coarse, recent fix is plenty, and faster. */
const MAX_FIX_AGE_MS = 10 * 60 * 1000;
const POSITION_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

/** Asks for permission (prompting if it still can), takes a fix and names its comuna. */
async function locateComuna(): Promise<Outcome> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== "granted") {
      return { error: "denied", blocked: !permission.canAskAgain };
    }
  } catch {
    return { error: "unavailable" };
  }

  let latitude: number;
  let longitude: number;
  try {
    if (!(await Location.hasServicesEnabledAsync())) return { error: "unavailable" };
    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: MAX_FIX_AGE_MS })) ??
      (await withTimeout(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }),
        POSITION_TIMEOUT_MS,
      ));
    ({ latitude, longitude } = position.coords);
  } catch {
    return { error: "unavailable" };
  }

  // The device's own geocoder names the comuna (the web asks OpenStreetMap).
  // Only the name comes from here: the rails search from the coordinates.
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    const county = place?.city || place?.district || place?.subregion || place?.region;
    if (county) return { county, latitude, longitude };
  } catch {
    // Falls through to "error".
  }
  return { error: "error" };
}

/** The lookup in flight, shared so a second tap waits on it instead of starting another. */
let pending: Promise<Outcome> | null = null;

function run(): Promise<Outcome> {
  pending ??= locateComuna().finally(() => {
    pending = null;
  });
  return pending;
}

/**
 * Fills in the comuna (and position) the user explores from.
 *
 * - **In the background**, once, when location permission is already granted
 *   and nothing is stored yet. It never prompts and stays silent on failure.
 * - **On request** (`detect`), which may show the permission prompt, replaces
 *   what is stored and reports progress through `status`. When the permission
 *   is blocked for good, it opens the app's system settings instead — the only
 *   place it can be turned back on.
 */
export function useComunaDetection({ background = true }: { background?: boolean } = {}) {
  const setLocation = useExploreLocationStore((s) => s.setLocation);
  const isHydrated = useExploreLocationStore((s) => s.isHydrated);
  const hasLocation = useExploreLocationStore((s) => s.location !== null);
  const [status, setStatus] = useState<ComunaDetectionStatus>("idle");

  const detect = useCallback(async (): Promise<ComunaDetectionStatus> => {
    setStatus("locating");
    const outcome = await run();
    if ("county" in outcome) {
      setLocation(outcome);
      setStatus("detected");
      return "detected";
    }
    if (outcome.error === "denied" && outcome.blocked) void Linking.openSettings();
    setStatus(outcome.error);
    return outcome.error;
  }, [setLocation]);

  useEffect(() => {
    if (!background || !isHydrated || hasLocation) return;
    let cancelled = false;
    (async () => {
      try {
        const { status: permission } = await Location.getForegroundPermissionsAsync();
        if (cancelled || permission !== "granted") return;
        const outcome = await run();
        // Re-checked: a location may have been set while the lookup ran.
        if (!cancelled && "county" in outcome && !useExploreLocationStore.getState().location) {
          setLocation(outcome);
        }
      } catch {
        // Silent by design.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [background, isHydrated, hasLocation, setLocation]);

  return { status, detect };
}
