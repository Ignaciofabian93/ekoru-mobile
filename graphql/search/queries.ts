import { gql } from "@apollo/client";

/** Searches every catalog of one country, in one language. */
export const SEARCH = gql`
  query Search($input: SearchInput!, $language: Language!, $country: String!) {
    search(input: $input, language: $language, country: $country) {
      searchId
      items {
        id
        type
        name
        price
        offerPrice
        hasOffer
        images
      }
      pageInfo {
        currentPage
        totalPages
        totalItems
      }
    }
  }
`;
