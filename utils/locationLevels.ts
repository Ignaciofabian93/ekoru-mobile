/** From the widest to the narrowest: each one belongs to the one before. */
const LEVELS = ["countryId", "regionId", "cityId", "countyId"] as const;

export type LocationLevel = (typeof LEVELS)[number];

export type LocationIds = Partial<Record<LocationLevel, number | null>>;

/** What changes when a level is picked: the ones below it are cleared, as they belong to another place. */
export const pickLocation = (level: LocationLevel, id: number): LocationIds =>
  Object.fromEntries(LEVELS.slice(LEVELS.indexOf(level)).map((key) => [key, key === level ? id : null]));
