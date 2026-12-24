import { gql } from "@apollo/client";

import { SELLER_HEADER_FRAGMENT } from "../users/fragments";
import { ENVIRONMENTAL_IMPACT_FIELDS_FRAGMENT, PRODUCT_CARD_FIELDS_FRAGMENT } from "./fragments";

export const GET_MARKETPLACE_CATALOG = gql`
  query GetMarketplaceCatalog($language: Language) {
    getMarketplaceCatalog(language: $language) {
      id
      name
      slug
      categories {
        id
        name
        slug
        productCategories {
          id
          name
          slug
        }
      }
    }
  }
`;

export const GET_PRODUCT_BY_ID = gql`
  ${ENVIRONMENTAL_IMPACT_FIELDS_FRAGMENT}
  ${SELLER_HEADER_FRAGMENT}
  query GetProductById($id: ID!) {
    getProductById(id: $id) {
      id
      name
      description
      brand
      color
      price
      images
      condition
      isExchangeable
      interests
      isActive
      reservedUntil
      soldAt
      sellerId
      environmentalImpact {
        ...EnvironmentalImpactFields
      }
      seller {
        ...SellerHeader
        phone
      }
    }
  }
`;

export const GET_PRODUCTS = gql`
  ${PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetProducts(
    $page: Int = 1
    $pageSize: Int = 10
    $filter: ProductFilterInput
    $sort: ProductSortInput
  ) {
    getProducts(page: $page, pageSize: $pageSize, filter: $filter, sort: $sort) {
      nodes {
        ...ProductCardFields
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;

export const GET_SELLER_STOREFRONT = gql`
  ${PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetSellerStorefront($sellerId: ID!, $page: Int = 1, $pageSize: Int = 100) {
    getProductsBySeller(sellerId: $sellerId, page: $page, pageSize: $pageSize) {
      nodes {
        ...ProductCardFields
        productCategoryId
        isActive
        soldAt
      }
    }
  }
`;

export const GET_MY_FAVORITES = gql`
  ${PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetMyFavorites($page: Int = 1, $pageSize: Int = 12) {
    getMyFavorites(page: $page, pageSize: $pageSize) {
      nodes {
        ...ProductCardFields
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;

export const GET_DEPARTMENT_PRODUCTS_BY_SLUG = gql`
  ${PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetDepartmentProductsBySlug(
    $slug: String!
    $language: Language!
    $page: Int = 1
    $pageSize: Int = 20
    $filter: ProductFilterInput
    $sort: ProductSortInput
  ) {
    getDepartmentProductsBySlug(
      slug: $slug
      language: $language
      page: $page
      pageSize: $pageSize
      filter: $filter
      sort: $sort
    ) {
      products {
        nodes {
          ...ProductCardFields
        }
        pageInfo {
          currentPage
          totalPages
          totalCount
        }
      }
      department {
        id
        translation {
          id
          name
          slug
        }
        departmentCategory {
          id
          translation {
            id
            name
            slug
          }
        }
      }
    }
  }
`;

export const GET_DEPARTMENT_CATEGORY_PRODUCTS_BY_SLUG = gql`
  ${PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetDepartmentCategoryProductsBySlug(
    $slug: String!
    $language: Language!
    $page: Int
    $pageSize: Int
    $filter: ProductFilterInput
    $sort: ProductSortInput
  ) {
    getDepartmentCategoryProductsBySlug(
      slug: $slug
      language: $language
      page: $page
      pageSize: $pageSize
      filter: $filter
      sort: $sort
    ) {
      products {
        nodes {
          ...ProductCardFields
        }
        pageInfo {
          currentPage
          totalPages
          totalCount
        }
      }
      departmentCategory {
        id
        translation {
          id
          name
          slug
        }
        productCategory {
          id
          translation {
            id
            name
            slug
          }
        }
      }
    }
  }
`;

export const GET_PRODUCT_CATEGORY_PRODUCTS_BY_SLUG = gql`
  ${PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetProductCategoryProductsBySlug(
    $slug: String!
    $language: Language!
    $page: Int
    $pageSize: Int
    $filter: ProductFilterInput
    $sort: ProductSortInput
  ) {
    getProductCategoryProductsBySlug(
      slug: $slug
      language: $language
      page: $page
      pageSize: $pageSize
      filter: $filter
      sort: $sort
    ) {
      products {
        nodes {
          ...ProductCardFields
        }
        pageInfo {
          currentPage
          totalPages
          totalCount
        }
      }
      productCategory {
        id
        translation {
          id
          name
          slug
        }
      }
    }
  }
`;

/** The seller's own products: for them the API adds the drafts and the sold ones. */
export const GET_MY_PRODUCTS = gql`
  query GetMyProducts($sellerId: ID!, $pageSize: Int!) {
    listings: getProductsBySeller(sellerId: $sellerId, pageSize: $pageSize) {
      nodes {
        id
        name
        price
        images
        isActive
        soldAt
      }
    }
  }
`;

export const GET_PRODUCT_TO_EDIT = gql`
  query GetProductToEdit($id: ID!) {
    listing: getProductById(id: $id) {
      id
      sellerId
      name
      description
      brand
      color
      price
      images
      condition
      conditionDescription
      isExchangeable
      badges
      interests
      productCategoryId
      productCategory {
        id
        departmentCategory {
          id
          departmentId
        }
      }
    }
  }
`;
