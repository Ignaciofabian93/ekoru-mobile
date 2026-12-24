import { gql } from "@apollo/client";

export const ADD_SERVICE_REVIEW = gql`
  mutation AddServiceReview($id: Int!, $rating: Int!, $comment: String) {
    addServiceReview(input: { serviceId: $id, rating: $rating, comment: $comment }) {
      id
    }
  }
`;

export const DELETE_SERVICE_REVIEW = gql`
  mutation DeleteServiceReview($id: ID!) {
    deleteServiceReview(id: $id)
  }
`;

export const ADD_STORE_PRODUCT_REVIEW = gql`
  mutation AddStoreProductReview($id: Int!, $rating: Int!, $comment: String) {
    addStoreProductReview(input: { storeProductId: $id, rating: $rating, comment: $comment }) {
      id
    }
  }
`;

export const DELETE_STORE_PRODUCT_REVIEW = gql`
  mutation DeleteStoreProductReview($id: ID!) {
    deleteStoreProductReview(id: $id)
  }
`;
