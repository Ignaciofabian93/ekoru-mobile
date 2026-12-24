import { WEB_APP_BASE_URL } from "@/config/endpoints";
import { MATERIALS, type LatLng, type RecyclePoint } from "../types";

/** The first request of an area waits for OpenStreetMap, which can take minutes. */
const GIVE_UP_AFTER_MS = 4 * 60_000;
const PAUSE_MS = 1_000;

interface WebPoint extends Pick<RecyclePoint, "id" | "name" | "operator" | "openingHours"> {
  lat: number;
  lon: number;
  materials: string[];
}

const toPoint = ({ lat, lon, materials, ...point }: WebPoint): RecyclePoint => ({
  ...point,
  coordinate: { latitude: lat, longitude: lon },
  materials: MATERIALS.filter((material) => materials.includes(material)),
});

/** The points within 10 km, nearest first, from the copy of OpenStreetMap the web keeps. */
export async function fetchRecyclePoints(
  { latitude, longitude }: LatLng,
  signal?: AbortSignal,
): Promise<RecyclePoint[]> {
  const url = `${WEB_APP_BASE_URL}/api/recycle-points?lat=${latitude.toFixed(5)}&lng=${longitude.toFixed(5)}`;
  const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;

  while (Date.now() < giveUpAt && !signal?.aborted) {
    const response = await fetch(url, { signal });
    if (response.status === 202) {
      await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
      continue;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { points = [] } = (await response.json()) as { points?: WebPoint[] };
    return points.map(toPoint);
  }
  throw new Error("Gave up waiting for the recycling points");
}
