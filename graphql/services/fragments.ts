import { gql } from "@apollo/client";

import { SELLER_CARD_FIELDS_FRAGMENT } from "../users/fragments";

/** What the card of a service shows. */
export const SERVICE_CARD_FIELDS_FRAGMENT = gql`
  ${SELLER_CARD_FIELDS_FRAGMENT}
  fragment ServiceCardFields on Service {
    id
    name
    description
    basePrice
    duration
    # Its own first photo, or the provider's logo when it has none.
    displayImage
    averageRating
    reviewCount
    isLiked
    serviceCategory {
      id
      subCategory
    }
    seller {
      ...SellerCardFields
    }
  }
`;
