import type { CommunityEvent } from "../types";

/** "Av. Italia 1234, Providencia, Santiago"; empty for an event that is only online. */
export const eventPlace = ({ locationType, address, countyName, cityName }: CommunityEvent): string =>
  locationType === "ONLINE" ? "" : [address, countyName, cityName].filter(Boolean).join(", ");

export const isFull = ({ remainingCapacity }: CommunityEvent): boolean =>
  typeof remainingCapacity === "number" && remainingCapacity <= 0;
