import { gql } from "@apollo/client";

import { HOME_MARKETPLACE_PRODUCT_FIELDS_FRAGMENT } from "./fragments";

const PAGE_INFO = `
  currentPage
  totalPages
  totalCount
  hasNextPage
  hasPreviousPage
  pageSize
`;

/** Products their sellers are willing to swap (home "ready to exchange" rail). */
export const GET_HOME_EXCHANGEABLE_PRODUCTS = gql`
  ${HOME_MARKETPLACE_PRODUCT_FIELDS_FRAGMENT}
  query GetHomeExchangeableProducts(
    $page: Int = 1
    $pageSize: Int = 8
    $filter: ProductFilterInput = { isExchangeable: true }
    $sort: ProductSortInput
  ) {
    getExchangeableProducts(page: $page, pageSize: $pageSize, filter: $filter, sort: $sort) {
      nodes {
        ...HomeMarketplaceProductFields
      }
      pageInfo {
        ${PAGE_INFO}
      }
    }
  }
`;

/**
 * The sale-only rail. `getExchangeableProducts` can't serve it — it forces
 * `filter.isExchangeable: true` server-side — so this asks `getProducts`.
 */
export const GET_HOME_SALE_PRODUCTS = gql`
  ${HOME_MARKETPLACE_PRODUCT_FIELDS_FRAGMENT}
  query GetHomeSaleProducts(
    $page: Int = 1
    $pageSize: Int = 8
    $filter: ProductFilterInput = { isExchangeable: false }
    $sort: ProductSortInput
  ) {
    getProducts(page: $page, pageSize: $pageSize, filter: $filter, sort: $sort) {
      nodes {
        ...HomeMarketplaceProductFields
      }
      pageInfo {
        ${PAGE_INFO}
      }
    }
  }
`;

/**
 * The "near you" marketplace rails: products from sellers in the comunas
 * `filter.countyIds` names. No default filter, so without countyIds it would
 * list the whole marketplace — callers skip it until the comunas are known.
 */
export const GET_HOME_NEARBY_MARKETPLACE_PRODUCTS = gql`
  ${HOME_MARKETPLACE_PRODUCT_FIELDS_FRAGMENT}
  query GetHomeNearbyMarketplaceProducts(
    $page: Int = 1
    $pageSize: Int = 12
    $filter: ProductFilterInput!
    $sort: ProductSortInput
  ) {
    getProducts(page: $page, pageSize: $pageSize, filter: $filter, sort: $sort) {
      nodes {
        ...HomeMarketplaceProductFields
      }
      pageInfo {
        ${PAGE_INFO}
      }
    }
  }
`;

/** Active businesses of one kind (stores or service providers) for the home rails. */
export const GET_HOME_BUSINESSES = gql`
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
        id
        sellerType
        isActive
        isVerified
        profile {
          ... on BusinessProfile {
            id
            sellerId
            businessName
            description
            logo
            coverImage
            businessType
            tags
          }
          ... on PersonProfile {
            id
            sellerId
            firstName
            lastName
            displayName
            profileImage
          }
        }
        county {
          id
          county
        }
      }
    }
  }
`;

/**
 * Visible-product counts per store, joined onto the business cards by id —
 * `Seller` carries no count. 50 is the subgraph's cap.
 */
export const GET_HOME_STORE_SELLER_COUNTS = gql`
  query GetHomeStoreSellerCounts($limit: Int = 50) {
    getStoreSellers(limit: $limit) {
      sellerId
      productCount
    }
  }
`;

/** Active-service counts per provider, joined the same way. */
export const GET_HOME_SERVICE_PROVIDER_COUNTS = gql`
  query GetHomeServiceProviderCounts($limit: Int = 50) {
    getServiceProviders(limit: $limit) {
      sellerId
      serviceCount
    }
  }
`;
