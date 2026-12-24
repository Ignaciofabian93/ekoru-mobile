import {
  ADD_SERVICE_REVIEW,
  ADD_STORE_PRODUCT_REVIEW,
  DELETE_SERVICE_REVIEW,
  DELETE_STORE_PRODUCT_REVIEW,
} from "@/graphql/reviews/mutations";
import { GET_SERVICE_REVIEWS, GET_STORE_PRODUCT_REVIEWS } from "@/graphql/reviews/queries";
import type { ApolloCache } from "@apollo/client";

/** What can be reviewed: a deal between people has its reputation instead. */
export const REVIEWS = {
  SERVICE: {
    list: GET_SERVICE_REVIEWS,
    add: ADD_SERVICE_REVIEW,
    remove: DELETE_SERVICE_REVIEW,
    field: "getServiceReviews",
    owner: "Service",
    averages: ["averageRating", "reviewCount"],
  },
  STORE_PRODUCT: {
    list: GET_STORE_PRODUCT_REVIEWS,
    add: ADD_STORE_PRODUCT_REVIEW,
    remove: DELETE_STORE_PRODUCT_REVIEW,
    field: "getStoreProductReviews",
    owner: "StoreProduct",
    averages: ["averageRating", "reviewsNumber"],
  },
} as const;

export type Reviewable = keyof typeof REVIEWS;

/** A review moves the list and the average, so both are asked again wherever they show. */
export function forgetReviews(cache: ApolloCache, kind: Reviewable, id: string) {
  const { field, owner, averages } = REVIEWS[kind];
  cache.evict({ id: "ROOT_QUERY", fieldName: field });
  for (const fieldName of averages) cache.evict({ id: `${owner}:${id}`, fieldName });
}
