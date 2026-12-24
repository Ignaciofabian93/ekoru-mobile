import { gql } from "@apollo/client";

import { SELLER_CARD_FIELDS_FRAGMENT } from "../users/fragments";

/** What a product saves and is made of. With no id to merge by, it is always asked for whole. */
export const ENVIRONMENTAL_IMPACT_FIELDS_FRAGMENT = gql`
  fragment EnvironmentalImpactFields on EnvironmentalImpact {
    totalCo2SavingsKG
    totalWaterSavingsLT
    materialBreakdown {
      materialType
      materialTypeLabel
      quantity
      unit
    }
  }
`;

/** What the card of a second-hand product shows. */
export const PRODUCT_CARD_FIELDS_FRAGMENT = gql`
  ${ENVIRONMENTAL_IMPACT_FIELDS_FRAGMENT}
  ${SELLER_CARD_FIELDS_FRAGMENT}
  fragment ProductCardFields on Product {
    id
    name
    price
    images
    condition
    isExchangeable
    isLiked
    environmentalImpact {
      ...EnvironmentalImpactFields
    }
    seller {
      ...SellerCardFields
    }
  }
`;
