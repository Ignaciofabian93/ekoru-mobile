import { gql } from "@apollo/client";

import { SELLER_HEADER_FRAGMENT } from "./fragments";

/** A seller's page. Their e-mail and social links come only when the API lets the visitor see them. */
export const GET_SELLER = gql`
  ${SELLER_HEADER_FRAGMENT}
  query GetSeller($id: ID!) {
    getSeller(id: $id) {
      ...SellerHeader
      createdAt
      email
      website
      socialMediaLinks
      country {
        id
        country
      }
      preferences {
        id
        showMySocials
      }
      profile {
        ... on BusinessProfile {
          id
          businessType
          shippingPolicy
          returnPolicy
          serviceArea
          yearsOfExperience
          travelRadius
          certifications
          businessHours
        }
      }
    }
  }
`;

/** Approved businesses, by what they offer: those with products and services are in both lists. */
export const GET_BUSINESSES = gql`
  ${SELLER_HEADER_FRAGMENT}
  query GetBusinesses($language: Language!, $page: Int!, $pageSize: Int!, $businessType: BusinessType!) {
    getSellers(
      language: $language
      page: $page
      pageSize: $pageSize
      businessType: $businessType
      isActive: true
    ) {
      nodes {
        # All of it, so the page of each one opens with its header.
        ...SellerHeader
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;
