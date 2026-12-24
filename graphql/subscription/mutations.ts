import { gql } from "@apollo/client";

import { PAYMENT_REDIRECT_FRAGMENT } from "../checkout/fragments";

/** Starts a one-time payment; it redirects like the cart's checkout. */
export const CREATE_MEMBERSHIP_PAYMENT = gql`
  ${PAYMENT_REDIRECT_FRAGMENT}
  mutation CreateMembershipPayment(
    $membershipId: Int!
    $returnUrl: String!
    $provider: ChileanPaymentProvider
  ) {
    createMembershipPayment(membershipId: $membershipId, returnUrl: $returnUrl, provider: $provider) {
      paymentId
      redirect {
        ...PaymentRedirectFields
      }
    }
  }
`;
