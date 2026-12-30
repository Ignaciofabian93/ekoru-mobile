import { gql } from "@apollo/client";

import { SELLER_HEADER_FRAGMENT, SELLER_NAME_FIELDS_FRAGMENT } from "../users/fragments";
import { SERVICE_CARD_FIELDS_FRAGMENT } from "./fragments";

export const GET_SERVICES_CATALOG = gql`
  query GetServiceCatalog($language: Language = ES) {
    getServiceCatalog(language: $language) {
      id
      name
      slug
      subCategoryItems {
        id
        name
        slug
      }
    }
  }
`;

export const GET_SERVICE_BY_ID = gql`
  ${SELLER_HEADER_FRAGMENT}
  query GetService($id: ID!) {
    getService(id: $id) {
      id
      name
      description
      sellerId
      pricingType
      basePrice
      priceRange
      duration
      images
      displayImage
      isActive
      isCurrentlyAvailable
      advanceBookingDays
      serviceRadius
      serviceLocations
      isRemoteService
      averageRating
      reviewCount
      serviceCategory {
        id
        subCategory
      }
      faqs {
        id
        question
        answer
      }
      packages {
        id
        name
        description
        totalPrice
        discountPercentage
        validityDays
        items {
          id
          quantity
          serviceName
        }
      }
      seller {
        ...SellerHeader
        phone
        # Resolved by transactions: an accepted quote is paid to the provider, who needs Cobros for it.
        canReceivePayments
      }
    }
  }
`;

export const GET_MY_FAVORITE_SERVICES = gql`
  ${SERVICE_CARD_FIELDS_FRAGMENT}
  query GetMyFavoriteServices($page: Int = 1, $pageSize: Int = 12) {
    getMyFavoriteServices(page: $page, pageSize: $pageSize) {
      nodes {
        ...ServiceCardFields
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;

export const GET_SERVICES_BY_SELLER = gql`
  ${SERVICE_CARD_FIELDS_FRAGMENT}
  query GetServicesBySeller($sellerId: ID!, $page: Int = 1, $pageSize: Int = 100, $isActive: Boolean) {
    getServicesBySeller(sellerId: $sellerId, page: $page, pageSize: $pageSize, isActive: $isActive) {
      nodes {
        ...ServiceCardFields
      }
    }
  }
`;

/** Its provider also gets the paused ones. */
export const GET_MY_SERVICES = gql`
  query GetMyServices($sellerId: ID!, $pageSize: Int!) {
    listings: getServicesBySeller(sellerId: $sellerId, pageSize: $pageSize) {
      nodes {
        id
        name
        price: basePrice
        images
        isActive
      }
    }
  }
`;

export const GET_SERVICE_TO_EDIT = gql`
  query GetServiceToEdit($id: ID!) {
    listing: getService(id: $id) {
      id
      sellerId
      name
      description
      images
      subcategoryId
      serviceCategory {
        id
        serviceCategoryId
      }
      tags
      pricingType
      basePrice
      priceRange
      duration
    }
  }
`;

export const GET_SERVICE_CATEGORY_SERVICES_BY_SLUG = gql`
  ${SERVICE_CARD_FIELDS_FRAGMENT}
  query GetServiceCategoryServicesBySlug(
    $slug: String!
    $language: Language!
    $page: Int = 1
    $pageSize: Int = 12
    $isActive: Boolean
    $sort: ServiceSortInput
  ) {
    getServiceCategoryServicesBySlug(
      slug: $slug
      language: $language
      page: $page
      pageSize: $pageSize
      isActive: $isActive
      sort: $sort
    ) {
      services {
        nodes {
          ...ServiceCardFields
        }
        pageInfo {
          currentPage
          totalPages
          totalCount
        }
      }
      serviceCategory {
        id
        category
        translation {
          id
          category
        }
        subcategories {
          id
          translation {
            id
            subCategory
            slug
          }
        }
      }
    }
  }
`;

export const GET_SERVICE_SUB_CATEGORY_SERVICES_BY_SLUG = gql`
  ${SERVICE_CARD_FIELDS_FRAGMENT}
  query GetServiceSubCategoryServicesBySlug(
    $slug: String!
    $language: Language!
    $page: Int = 1
    $pageSize: Int = 12
    $isActive: Boolean
    $sort: ServiceSortInput
  ) {
    getServiceSubCategoryServicesBySlug(
      slug: $slug
      language: $language
      page: $page
      pageSize: $pageSize
      isActive: $isActive
      sort: $sort
    ) {
      services {
        nodes {
          ...ServiceCardFields
        }
        pageInfo {
          currentPage
          totalPages
          totalCount
        }
      }
      serviceSubCategory {
        id
        serviceCategoryId
        subCategory
        translation {
          id
          subCategory
        }
      }
    }
  }
`;

/** The providers with a service in a category, those with the most first. */
export const GET_SERVICE_PROVIDERS = gql`
  ${SELLER_NAME_FIELDS_FRAGMENT}
  query GetServiceProviders($categoryId: ID!, $limit: Int = 24) {
    businesses: getServiceProviders(categoryId: $categoryId, limit: $limit) {
      seller {
        ...SellerNameFields
      }
    }
  }
`;
