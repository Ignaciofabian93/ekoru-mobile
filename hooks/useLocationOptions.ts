import type { Option } from "@/components/Primitives/Select/Select";
import {
  GET_CITIES_BY_REGION,
  GET_COUNTIES_BY_CITY,
  GET_COUNTRIES,
  GET_REGIONS_BY_COUNTRY,
} from "@/graphql/location/queries";
import type { City, Country, County, Region } from "@/types/location";
import type { LocationIds, LocationLevel } from "@/utils/locationLevels";
import { useQuery } from "@apollo/client/react";

/** The choices of each level, given the ones picked above it. */
export default function useLocationOptions({
  countryId,
  regionId,
  cityId,
}: LocationIds): Record<LocationLevel, Option[]> {
  const { data: countries } = useQuery<{ countries: Country[] }>(GET_COUNTRIES);
  const { data: regions } = useQuery<{ regionsByCountryId: Region[] }>(GET_REGIONS_BY_COUNTRY, {
    variables: { countryId },
    skip: !countryId,
  });
  const { data: cities } = useQuery<{ citiesByRegionId: City[] }>(GET_CITIES_BY_REGION, {
    variables: { regionId },
    skip: !regionId,
  });
  const { data: counties } = useQuery<{ countiesByCityId: County[] }>(GET_COUNTIES_BY_CITY, {
    variables: { cityId },
    skip: !cityId,
  });

  return {
    countryId: (countries?.countries ?? []).map((c) => ({ value: c.id, label: c.country })),
    regionId: (regions?.regionsByCountryId ?? []).map((r) => ({ value: r.id, label: r.region })),
    cityId: (cities?.citiesByRegionId ?? []).map((c) => ({ value: c.id, label: c.city })),
    countyId: (counties?.countiesByCityId ?? []).map((c) => ({ value: c.id, label: c.county })),
  };
}
