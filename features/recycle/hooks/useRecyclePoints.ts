import useOnReturn from "@/hooks/useOnReturn";
import { allowLocation, canLocate, currentPosition } from "@/lib/location";
import { logger } from "@/lib/logger";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchRecyclePoints } from "../api/fetchRecyclePoints";
import type { LatLng, RecyclePoint } from "../types";
import { distanceKm } from "../utils/area";

/** The web's distances; the points always load up to the widest. */
export const RADII_KM = [1, 2, 5, 10] as const;

export type RadiusKm = (typeof RADII_KM)[number];

/** On a map of one to ten kilometres, a position of two minutes ago is as good as a new one. */
const MAX_POSITION_AGE_MS = 2 * 60_000;

/** From here on the load is slow enough to say why. */
const SLOW_AFTER_MS = 8_000;

type Status = "locating" | "loading" | "ready" | "denied" | "unavailable" | "error";

/** Where the person is, and the recycling points around. */
export default function useRecyclePoints() {
  const [status, setStatus] = useState<Status>("locating");
  const [location, setLocation] = useState<LatLng | null>(null);
  const [found, setFound] = useState<RecyclePoint[]>([]);
  const [radius, setRadius] = useState<RadiusKm>(5);
  const [isSlow, setSlow] = useState(false);
  const [tries, setTries] = useState(0);
  const retry = useCallback(() => setTries((count) => count + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let slowTimer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      setStatus("locating");
      setSlow(false);
      const isAllowed = await allowLocation({ orSettings: tries > 0 });
      if (signal.aborted) return;
      if (!isAllowed) {
        setStatus("denied");
        return;
      }
      const position = await currentPosition({
        accuracy: Location.Accuracy.Balanced,
        maxAge: MAX_POSITION_AGE_MS,
      });
      if (signal.aborted) return;
      if (!position) {
        setStatus("unavailable");
        return;
      }
      setLocation(position);
      setStatus("loading");
      slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
      const points = await fetchRecyclePoints(position, signal);
      if (signal.aborted) return;
      setFound(points);
      setStatus("ready");
    };

    // After the tab's transition: state changes in the middle of it crash Fabric.
    const task = requestIdleCallback(() => {
      load()
        .catch((error) => {
          if (signal.aborted) return;
          logger.warn("[recycle] could not load the map", error);
          setStatus("error");
        })
        .finally(() => clearTimeout(slowTimer));
    });

    return () => {
      cancelIdleCallback(task);
      clearTimeout(slowTimer);
      controller.abort();
    };
  }, [tries]);

  // Back from the phone's settings, it may be allowed or turned on now
  const retryIfPossible = useCallback(async () => {
    if (await canLocate()) retry();
  }, [retry]);
  useOnReturn(status === "denied" || status === "unavailable", retryIfPossible);

  const points = useMemo(
    () => (location ? found.filter(({ coordinate }) => distanceKm(location, coordinate) <= radius) : []),
    [found, location, radius],
  );

  return {
    status,
    isSlow,
    location,
    points,
    radius,
    setRadius,
    retry,
  };
}
