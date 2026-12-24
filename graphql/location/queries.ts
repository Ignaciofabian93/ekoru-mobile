import { gql } from "@apollo/client";

export const GET_COUNTRIES = gql`
  query GetCountries {
    countries {
      id
      country
    }
  }
`;

export const GET_REGIONS_BY_COUNTRY = gql`
  query GetRegionsByCountry($countryId: Int!) {
    regionsByCountryId(countryId: $countryId) {
      id
      region
    }
  }
`;

export const GET_CITIES_BY_REGION = gql`
  query GetCitiesByRegion($regionId: Int!) {
    citiesByRegionId(regionId: $regionId) {
      id
      city
    }
  }
`;

export const GET_COUNTIES_BY_CITY = gql`
  query GetCountiesByCity($cityId: Int!) {
    countiesByCityId(cityId: $cityId) {
      id
      county
    }
  }
`;

/** Comunas within `radiusKm` of a point, nearest first. */
export const GET_COUNTIES_NEAR = gql`
  query GetCountiesNear($radiusKm: Float!, $latitude: Float, $longitude: Float, $language: Language) {
    countiesNear(radiusKm: $radiusKm, latitude: $latitude, longitude: $longitude, language: $language) {
      id
    }
  }
`;
