import { gql } from "@apollo/client";

import { PRODUCT_CARD_FIELDS_FRAGMENT } from "../marketplace/fragments";
import { SERVICE_CARD_FIELDS_FRAGMENT } from "../services/fragments";
import { STORE_PRODUCT_CARD_FIELDS_FRAGMENT } from "../stores/fragments";

/** Searches every catalog of one country, in one language. */
export const SEARCH = gql`
  ${PRODUCT_CARD_FIELDS_FRAGMENT}
  ${STORE_PRODUCT_CARD_FIELDS_FRAGMENT}
  ${SERVICE_CARD_FIELDS_FRAGMENT}
  query Search($input: SearchInput!, $language: Language!, $country: String!) {
    search(input: $input, language: $language, country: $country) {
      searchId
      items {
        id
        type
        # Only the one of its type, and none once the listing is gone.
        product {
          ...ProductCardFields
        }
        storeProduct {
          ...StoreProductCardFields
        }
        service {
          ...ServiceCardFields
        }
      }
      facets {
        types {
          name
          count
        }
        categories {
          name
          count
        }
      }
      pageInfo {
        currentPage
        pageSize
        totalPages
        totalItems
      }
    }
  }
`;
