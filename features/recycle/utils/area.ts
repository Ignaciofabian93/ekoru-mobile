import type { LatLng } from "../types";

const EARTH_RADIUS_KM = 6371;
const RING_STEPS = 64;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** As the crow flies. */
export function distanceKm(from: LatLng, to: LatLng) {
  const lat = toRadians(to.latitude - from.latitude);
  const lng = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(lat / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(lng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

/** The circle around a place: its outline and the box it fits in, longitude first as in GeoJSON. */
export function areaAround({ latitude, longitude }: LatLng, radiusKm: number) {
  const height = (radiusKm / EARTH_RADIUS_KM) * (180 / Math.PI);
  const width = height / Math.cos(toRadians(latitude));

  const ring = Array.from({ length: RING_STEPS + 1 }, (_, step) => {
    const angle = ((step % RING_STEPS) / RING_STEPS) * 2 * Math.PI;
    return [longitude + width * Math.cos(angle), latitude + height * Math.sin(angle)];
  });
  const bounds: [west: number, south: number, east: number, north: number] = [
    longitude - width,
    latitude - height,
    longitude + width,
    latitude + height,
  ];
  return { ring, bounds };
}
