import { gql } from "@apollo/client";

// Fragments for the home rails — ported from the web app's
// `graphql/home/fragments.ts`. The marketplace cards read the product's
// scalars, environmental impact and seller (with its comuna), nothing more.

export const HOME_ENVIRONMENTAL_IMPACT_FIELDS_FRAGMENT = gql`
  fragment HomeEnvironmentalImpactFields on EnvironmentalImpact {
    totalCo2SavingsKG
    totalWaterSavingsLT
    materialBreakdown {
      materialType
      materialTypeLabel
      quantity
      unit
      co2SavingsKG
      waterSavingsLT
    }
  }
`;

export const HOME_SELLER_FIELDS_FRAGMENT = gql`
  fragment HomeSellerFields on Seller {
    id
    email
    sellerType
    isActive
    isVerified
    address
    phone
    profile {
      ... on PersonProfile {
        id
        sellerId
        firstName
        lastName
        displayName
        profileImage
        coverImage
        allowExchanges
      }
      ... on BusinessProfile {
        id
        sellerId
        businessName
        description
        logo
        coverImage
        businessType
      }
    }
    county {
      id
      county
      cityId
    }
  }
`;

export const HOME_MARKETPLACE_PRODUCT_FIELDS_FRAGMENT = gql`
  ${HOME_ENVIRONMENTAL_IMPACT_FIELDS_FRAGMENT}
  ${HOME_SELLER_FIELDS_FRAGMENT}
  fragment HomeMarketplaceProductFields on Product {
    id
    name
    description
    images
    brand
    price
    condition
    isActive
    isExchangeable
    sellerId
    environmentalImpact {
      ...HomeEnvironmentalImpactFields
    }
    seller {
      ...HomeSellerFields
    }
  }
`;
