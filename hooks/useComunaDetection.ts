import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";

import useOnReturn from "@/hooks/useOnReturn";
import { allowLocation, canLocate, currentPosition } from "@/lib/location";
import useExploreLocationStore, { type ExploreLocation } from "@/store/useExploreLocationStore";

/** Where a "use my location" request stands. */
export type ComunaDetectionStatus =
  | "idle"
  | "locating"
  | "detected"
  | "denied"
  /** Permission is fine but the device gave no position (location off, timeout). */
  | "unavailable"
  /** We had a position but couldn't name its comuna. */
  | "error";

type Outcome = ExploreLocation | { error: "denied" | "unavailable" | "error" };

/** A comuna is kilometres wide: a coarse, recent fix is plenty, and faster. */
const MAX_FIX_AGE_MS = 10 * 60 * 1000;

/** Asks for permission if it still has to, takes a position and names its comuna. */
async function locateComuna(isSilent: boolean): Promise<Outcome> {
  if (!(await allowLocation({ orSettings: true }))) return { error: "denied" };
  const position = await currentPosition({
    accuracy: Location.Accuracy.Low,
    maxAge: MAX_FIX_AGE_MS,
    isSilent,
  });
  if (!position) return { error: "unavailable" };

  // The phone's own geocoder, only for the name
  const [place] = await Location.reverseGeocodeAsync(position).catch(() => []);
  const county = place?.city || place?.district || place?.subregion || place?.region;
  return county
    ? { county, countryCode: place.isoCountryCode ?? undefined, ...position }
    : { error: "error" };
}

/** The lookup in flight, shared so a second tap waits on it instead of starting another. */
let pending: Promise<Outcome> | null = null;

function run(isSilent = false): Promise<Outcome> {
  pending ??= locateComuna(isSilent)
    .catch((): Outcome => ({ error: "unavailable" }))
    .finally(() => {
      pending = null;
    });
  return pending;
}

/** The comuna to explore from: read in silence once location is allowed, or on request (`detect`). */
export default function useComunaDetection() {
  const setLocation = useExploreLocationStore((s) => s.setLocation);
  const isMissing = useExploreLocationStore((s) => s.isHydrated && s.location === null);
  const [status, setStatus] = useState<ComunaDetectionStatus>("idle");

  const detect = useCallback(async (): Promise<ComunaDetectionStatus> => {
    setStatus("locating");
    const outcome = await run();
    if ("county" in outcome) setLocation(outcome);
    const next = "county" in outcome ? "detected" : outcome.error;
    setStatus(next);
    return next;
  }, [setLocation]);

  const readInSilence = useCallback(async () => {
    try {
      if (!(await canLocate())) return;
      const outcome = await run(true);
      // Re-checked: a location may have been set while the lookup ran.
      if ("county" in outcome && !useExploreLocationStore.getState().location) setLocation(outcome);
    } catch {
      // Silent by design.
    }
  }, [setLocation]);

  useEffect(() => {
    if (isMissing) void readInSilence();
  }, [isMissing, readInSilence]);

  // Back from the phone's settings, it may be allowed now
  useOnReturn(isMissing, readInSilence);

  return { status, detect };
}
