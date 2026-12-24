import { gql } from "@apollo/client";

import { SELLER_CARD_FIELDS_FRAGMENT } from "../users/fragments";

/** What the card of a store's product shows. */
export const STORE_PRODUCT_CARD_FIELDS_FRAGMENT = gql`
  ${SELLER_CARD_FIELDS_FRAGMENT}
  fragment StoreProductCardFields on StoreProduct {
    id
    name
    price
    hasOffer
    offerPrice
    images
    stock
    isLowStock
    averageRating
    reviewsNumber
    isLiked
    materials {
      id
      label
      percentage
    }
    seller {
      ...SellerCardFields
    }
  }
`;
