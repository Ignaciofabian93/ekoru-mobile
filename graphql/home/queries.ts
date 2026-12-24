import { gql } from "@apollo/client";

import { SELLER_HEADER_FRAGMENT } from "../users/fragments";

/** Active businesses of one kind: stores or service providers. */
export const GET_HOME_BUSINESSES = gql`
  ${SELLER_HEADER_FRAGMENT}
  query GetHomeBusinesses(
    $language: Language!
    $page: Int!
    $pageSize: Int!
    $businessType: BusinessType
    $isActive: Boolean
    $countyIds: [Int!]
  ) {
    getSellers(
      language: $language
      page: $page
      pageSize: $pageSize
      businessType: $businessType
      isActive: $isActive
      countyIds: $countyIds
    ) {
      nodes {
        # All of it: a business with nothing listed only has this for its page.
        ...SellerHeader
        profile {
          ... on BusinessProfile {
            id
            tags
          }
        }
      }
    }
  }
`;

/** What these businesses have published, for their cards. */
export const GET_HOME_PUBLISHED_COUNTS = gql`
  query GetHomePublishedCounts($sellerIds: [ID!]!) {
    getStoreSellers(sellerIds: $sellerIds) {
      sellerId
      productCount
    }
    getServiceProviders(sellerIds: $sellerIds) {
      sellerId
      serviceCount
    }
  }
`;
