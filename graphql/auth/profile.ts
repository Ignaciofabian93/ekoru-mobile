import { gql } from "@apollo/client";
import {
  BUSINESS_PROFILE_FIELDS_FRAGMENT,
  PERSON_PROFILE_FIELDS_FRAGMENT,
  SELLER_FIELDS_FRAGMENT,
  SELLER_PREFERENCES_FIELDS_FRAGMENT,
} from "../users/fragments";

export const UPDATE_SELLER = gql`
  ${SELLER_FIELDS_FRAGMENT}
  mutation UpdateSeller($input: UpdateSellerInput!) {
    updateSeller(input: $input) {
      ...SellerFields
    }
  }
`;

export const UPDATE_PERSON_PROFILE = gql`
  ${PERSON_PROFILE_FIELDS_FRAGMENT}
  mutation UpdatePersonProfile($input: UpdatePersonProfileInput!) {
    updatePersonProfile(input: $input) {
      ...PersonProfileFields
    }
  }
`;

export const UPDATE_BUSINESS_PROFILE = gql`
  ${BUSINESS_PROFILE_FIELDS_FRAGMENT}
  mutation UpdateBusinessProfile($input: UpdateBusinessProfileInput!) {
    updateBusinessProfile(input: $input) {
      ...BusinessProfileFields
    }
  }
`;

export const UPDATE_SELLER_PREFERENCES = gql`
  ${SELLER_PREFERENCES_FIELDS_FRAGMENT}
  mutation UpdateSellerPreferences($input: UpdateSellerPreferencesInput!) {
    updateSellerPreferences(input: $input) {
      ...SellerPreferencesFields
    }
  }
`;

export const UPDATE_PASSWORD = gql`
  mutation UpdatePassword($currentPassword: String!, $newPassword: String!, $language: Language) {
    updatePassword(currentPassword: $currentPassword, newPassword: $newPassword, language: $language) {
      id
    }
  }
`;

/** Emails a reset link that opens the web; it never says whether the address has an account. */
export const REQUEST_PASSWORD_RESET = gql`
  mutation RequestPasswordReset($email: String!, $language: Language = ES) {
    requestPasswordReset(email: $email, language: $language)
  }
`;

/** Hides the seller and everything they published until they come back. */
export const DEACTIVATE_ACCOUNT = gql`
  mutation DeactivateAccount($language: Language!) {
    deactivateAccount(language: $language) {
      id
    }
  }
`;

export const REACTIVATE_ACCOUNT = gql`
  mutation ReactivateAccount($language: Language!) {
    reactivateAccount(language: $language) {
      id
    }
  }
`;

/** For good: the API refuses while an order, a payment, a booking or a deal is pending. */
export const DELETE_ACCOUNT = gql`
  mutation DeleteAccount($language: Language!) {
    deleteAccount(language: $language)
  }
`;
