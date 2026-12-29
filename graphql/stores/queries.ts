import { gql } from "@apollo/client";

import { SELLER_HEADER_FRAGMENT, SELLER_NAME_FIELDS_FRAGMENT } from "../users/fragments";
import { STORE_PRODUCT_CARD_FIELDS_FRAGMENT } from "./fragments";

export const GET_STORES_CATALOG = gql`
  query GetStoreCatalog($language: Language = ES) {
    getStoreCatalog(language: $language) {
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

export const GET_STORE_PRODUCT_BY_ID = gql`
  ${SELLER_HEADER_FRAGMENT}
  query GetStoreProductById($id: ID!) {
    getStoreProductById(id: $id) {
      id
      name
      description
      brand
      color
      price
      hasOffer
      offerPrice
      stock
      images
      isActive
      weight
      weightUnit
      length
      width
      height
      dimensionUnit
      recycledContent
      warranty
      warrantyDuration
      features
      averageRating
      reviewsNumber
      sellerId
      materials {
        id
        label
        percentage
      }
      seller {
        ...SellerHeader
        phone
        # Resolved by transactions: a store without Cobros sells nothing yet (TRX-4).
        canReceivePayments
      }
    }
  }
`;

export const GET_STORE_PRODUCTS = gql`
  ${STORE_PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetStoreProducts(
    $page: Int = 1
    $pageSize: Int = 20
    $filter: StoreProductFilterInput
    $sort: StoreProductSortInput
  ) {
    getStoreProducts(page: $page, pageSize: $pageSize, filter: $filter, sort: $sort) {
      nodes {
        ...StoreProductCardFields
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;

export const GET_STORE_PRODUCTS_BY_SELLER = gql`
  ${STORE_PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetStoreProductsBySeller($sellerId: ID!, $page: Int = 1, $pageSize: Int = 100) {
    getStoreProductsBySeller(sellerId: $sellerId, page: $page, pageSize: $pageSize) {
      nodes {
        ...StoreProductCardFields
        isActive
        storeSubCategory {
          id
        }
      }
    }
  }
`;

/** Its owner also gets the paused ones. */
export const GET_MY_STORE_PRODUCTS = gql`
  query GetMyStoreProducts($sellerId: ID!, $pageSize: Int!) {
    listings: getStoreProductsBySeller(sellerId: $sellerId, pageSize: $pageSize) {
      nodes {
        id
        name
        price
        hasOffer
        offerPrice
        stock
        images
        isActive
      }
    }
  }
`;

export const GET_STORE_PRODUCT_TO_EDIT = gql`
  query GetStoreProductToEdit($id: ID!) {
    listing: getStoreProductById(id: $id) {
      id
      sellerId
      name
      description
      brand
      color
      images
      storeSubCategory {
        id
        storeCategoryId
      }
      materials {
        id
        materialTypeId
        percentage
      }
      recycledContent
      price
      stock
      hasOffer
      offerPrice
      lowStockThreshold
      weight
      weightUnit
      size
      length
      width
      height
      dimensionUnit
      warranty
      warrantyDuration
      features
      tags
      sku
      barcode
    }
  }
`;

export const GET_MATERIALS = gql`
  query GetMaterials($language: Language) {
    materials(language: $language) {
      id
      label
    }
  }
`;

export const GET_MY_FAVORITE_STORE_PRODUCTS = gql`
  ${STORE_PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetMyFavoriteStoreProducts($page: Int = 1, $pageSize: Int = 12) {
    getMyFavoriteStoreProducts(page: $page, pageSize: $pageSize) {
      nodes {
        ...StoreProductCardFields
      }
      pageInfo {
        currentPage
        totalPages
        totalCount
      }
    }
  }
`;

export const GET_STORE_CATEGORY_PRODUCTS_BY_SLUG = gql`
  ${STORE_PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetStoreCategoryProductsBySlug(
    $slug: String!
    $language: Language!
    $page: Int = 1
    $pageSize: Int = 12
    $filter: StoreProductFilterInput
    $sort: StoreProductSortInput
  ) {
    getStoreCategoryProductsBySlug(
      slug: $slug
      language: $language
      page: $page
      pageSize: $pageSize
      filter: $filter
      sort: $sort
    ) {
      products {
        nodes {
          ...StoreProductCardFields
        }
        pageInfo {
          currentPage
          totalPages
          totalCount
        }
      }
      storeCategory {
        id
        translation {
          id
          name
          slug
        }
        storeSubCategory {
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

export const GET_STORE_SUB_CATEGORY_PRODUCTS_BY_SLUG = gql`
  ${STORE_PRODUCT_CARD_FIELDS_FRAGMENT}
  query GetStoreSubCategoryProductsBySlug(
    $slug: String!
    $language: Language!
    $page: Int = 1
    $pageSize: Int = 12
    $filter: StoreProductFilterInput
    $sort: StoreProductSortInput
  ) {
    getStoreSubCategoryProductsBySlug(
      slug: $slug
      language: $language
      page: $page
      pageSize: $pageSize
      filter: $filter
      sort: $sort
    ) {
      products {
        nodes {
          ...StoreProductCardFields
        }
        pageInfo {
          currentPage
          totalPages
          totalCount
        }
      }
      storeSubCategory {
        id
        storeCategoryId
        translation {
          id
          name
          slug
        }
      }
    }
  }
`;

/** The stores with something on sale in a category, those with the most first. */
export const GET_STORE_SELLERS = gql`
  ${SELLER_NAME_FIELDS_FRAGMENT}
  query GetStoreSellers($categoryId: ID!, $limit: Int = 24) {
    businesses: getStoreSellers(categoryId: $categoryId, limit: $limit) {
      seller {
        ...SellerNameFields
      }
    }
  }
`;
