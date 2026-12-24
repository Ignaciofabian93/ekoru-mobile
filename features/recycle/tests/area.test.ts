import { areaAround, distanceKm } from "../utils/area";

const SANTIAGO = { latitude: -33.4489, longitude: -70.6693 };

describe("area", () => {
  it("measures the distance between two places", () => {
    expect(distanceKm(SANTIAGO, SANTIAGO)).toBe(0);
    expect(distanceKm(SANTIAGO, { latitude: -33.0472, longitude: -71.6127 })).toBeCloseTo(98.6, 0);
  });

  it("draws a closed circle of that radius, inside its bounds", () => {
    const { ring, bounds } = areaAround(SANTIAGO, 5);

    expect(ring[0]).toEqual(ring[ring.length - 1]);
    for (const [longitude, latitude] of ring) {
      expect(distanceKm(SANTIAGO, { latitude, longitude })).toBeCloseTo(5, 1);
    }
    expect(bounds[0]).toBeCloseTo(Math.min(...ring.map(([longitude]) => longitude)), 6);
    expect(bounds[3]).toBeCloseTo(Math.max(...ring.map(([, latitude]) => latitude)), 6);
  });
});
