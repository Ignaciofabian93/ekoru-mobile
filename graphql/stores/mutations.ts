import { gql } from "@apollo/client";

export const ADD_STORE_PRODUCT = gql`
  mutation AddStoreProduct($input: AddStoreProductInput!) {
    addStoreProduct(input: $input) {
      id
      name
    }
  }
`;

/** Answers what it can change, so that every screen showing the product follows. */
export const UPDATE_STORE_PRODUCT = gql`
  mutation UpdateStoreProduct($input: UpdateStoreProductInput!) {
    updateStoreProduct(input: $input) {
      id
      name
      description
      brand
      color
      price
      hasOffer
      offerPrice
      stock
      isLowStock
      images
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
      materials {
        id
        label
        percentage
      }
    }
  }
`;

export const TOGGLE_STORE_PRODUCT_ACTIVE = gql`
  mutation ToggleStoreProductActive($id: ID!) {
    toggleStoreProductActive(id: $id) {
      id
      isActive
    }
  }
`;

export const DELETE_STORE_PRODUCT = gql`
  mutation DeleteStoreProduct($id: ID!) {
    deleteStoreProduct(id: $id) {
      id
    }
  }
`;

export const TOGGLE_STORE_PRODUCT_LIKE = gql`
  mutation ToggleStoreProductLike($storeProductId: ID!) {
    toggleStoreProductLike(storeProductId: $storeProductId) {
      id
      isLiked
    }
  }
`;
