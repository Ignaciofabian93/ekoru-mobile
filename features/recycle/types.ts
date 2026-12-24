export interface LatLng {
  latitude: number;
  longitude: number;
}

/** What a point says it takes, as OpenStreetMap tags it (`recycling:glass=yes`). */
export const MATERIALS = [
  "glass",
  "paper",
  "cardboard",
  "plastic",
  "plastic_bottles",
  "cans",
  "aluminium",
  "metal",
  "clothes",
  "batteries",
  "electronics",
  "organic",
  "wood",
] as const;

type Material = (typeof MATERIALS)[number];

export interface RecyclePoint {
  id: number;
  coordinate: LatLng;
  name?: string;
  operator?: string;
  openingHours?: string;
  materials: Material[];
}
