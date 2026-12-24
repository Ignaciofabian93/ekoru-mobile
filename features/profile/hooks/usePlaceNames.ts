import useLocationOptions from "@/hooks/useLocationOptions";
import type { LocationIds } from "@/utils/locationLevels";

/** County, city and region of an address that only holds their ids. */
export default function usePlaceNames(ids: LocationIds): string[] {
  const options = useLocationOptions(ids);
  const levels = ["countyId", "cityId", "regionId"] as const;
  return levels.flatMap((level) => options[level].find(({ value }) => value === ids[level])?.label ?? []);
}
