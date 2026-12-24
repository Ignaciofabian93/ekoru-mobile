import { gql } from "@apollo/client";

/** The caller's active membership term, or null on the free plan. */
export const MY_SUBSCRIPTION = gql`
  query MySubscription {
    mySubscription {
      id
      membershipId
      plan
      endDate
    }
  }
`;

/** Every plan for people, once per number of months, with the price of one country. */
export const PERSON_MEMBERSHIPS = gql`
  query PersonMemberships($language: Language, $countryId: Int) {
    personMemberships(language: $language, countryId: $countryId) {
      id
      membershipType
      durationMonths
      pricing {
        id
        currency
        price
      }
      translation {
        id
        name
        description
      }
    }
  }
`;

export const BUSINESS_MEMBERSHIPS = gql`
  query BusinessMemberships($language: Language, $countryId: Int) {
    businessMemberships(language: $language, countryId: $countryId) {
      id
      membershipType
      durationMonths
      pricing {
        id
        currency
        price
      }
      translation {
        id
        name
        description
      }
    }
  }
`;
