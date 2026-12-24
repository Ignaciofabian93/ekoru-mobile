import { gql } from "@apollo/client";

// The profile keeps its id everywhere: it is what tells the cache two answers are about the same one.

/** A seller's name and photo. */
export const SELLER_NAME_FIELDS_FRAGMENT = gql`
  fragment SellerNameFields on Seller {
    id
    profile {
      ... on PersonProfile {
        id
        firstName
        lastName
        displayName
        profileImage
      }
      ... on BusinessProfile {
        id
        businessName
        logo
      }
    }
  }
`;

/** Who offers a listing, on the back of its card. */
export const SELLER_CARD_FIELDS_FRAGMENT = gql`
  ${SELLER_NAME_FIELDS_FRAGMENT}
  fragment SellerCardFields on Seller {
    ...SellerNameFields
    county {
      id
      county
    }
    region {
      id
      region
    }
  }
`;

/** The top of a seller's page. */
export const SELLER_HEADER_FRAGMENT = gql`
  fragment SellerHeader on Seller {
    id
    sellerType
    isVerified
    address
    county {
      id
      county
    }
    region {
      id
      region
    }
    profile {
      ... on PersonProfile {
        id
        firstName
        lastName
        displayName
        bio
        profileImage
        coverImage
      }
      ... on BusinessProfile {
        id
        businessName
        description
        logo
        coverImage
      }
    }
  }
`;

export const SELLER_PREFERENCES_FIELDS_FRAGMENT = gql`
  fragment SellerPreferencesFields on SellerPreferences {
    id
    enableEmailNotifications
    enableTwoFactorAuth
    showMySocials
    showMyAddress
  }
`;

/** The account of the signed-in seller, without its profile. */
export const SELLER_FIELDS_FRAGMENT = gql`
  ${SELLER_PREFERENCES_FIELDS_FRAGMENT}
  fragment SellerFields on Seller {
    id
    email
    sellerType
    isActive
    isVerified
    address
    county {
      id
      county
    }
    city {
      id
      city
    }
    region {
      id
      region
    }
    country {
      id
      country
      code
    }
    phone
    website
    preferredContactMethod
    socialMediaLinks
    points
    sellerLevel {
      id
      levelName
    }
    preferences {
      ...SellerPreferencesFields
    }
  }
`;

export const PERSON_PROFILE_FIELDS_FRAGMENT = gql`
  fragment PersonProfileFields on PersonProfile {
    id
    firstName
    lastName
    displayName
    bio
    birthday
    profileImage
    coverImage
    allowExchanges
  }
`;

export const BUSINESS_PROFILE_FIELDS_FRAGMENT = gql`
  fragment BusinessProfileFields on BusinessProfile {
    id
    businessName
    description
    logo
    coverImage
    businessType
    legalBusinessName
    taxId
    businessStartDate
    legalRepresentative
    legalRepresentativeTaxId
    shippingPolicy
    returnPolicy
    serviceArea
    yearsOfExperience
    travelRadius
  }
`;
