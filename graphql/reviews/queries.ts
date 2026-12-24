import { gql } from "@apollo/client";

// Both kinds answer with the same shape, so one screen reads them all.

export const GET_SERVICE_REVIEWS = gql`
  query GetServiceReviews($id: ID!, $pageSize: Int!) {
    reviews: getServiceReviews(serviceId: $id, page: 1, pageSize: $pageSize) {
      nodes {
        id
        rating
        comment
        isVerifiedPurchase
        createdAt
        authorId: reviewerId
      }
      pageInfo {
        totalCount
      }
    }
  }
`;

export const GET_STORE_PRODUCT_REVIEWS = gql`
  query GetStoreProductReviews($id: ID!, $pageSize: Int!) {
    reviews: getStoreProductReviews(storeProductId: $id, page: 1, pageSize: $pageSize) {
      nodes {
        id
        rating
        comment
        isVerifiedPurchase
        createdAt
        authorId: userId
      }
      pageInfo {
        totalCount
      }
    }
  }
`;
