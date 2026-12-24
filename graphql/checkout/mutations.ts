import { gql } from "@apollo/client";

import { PAYMENT_REDIRECT_FRAGMENT } from "./fragments";

export const CREATE_ORDER = gql`
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      id
    }
  }
`;

export const CREATE_PAYMENT = gql`
  ${PAYMENT_REDIRECT_FRAGMENT}
  mutation CreatePayment($input: CreatePaymentInput!) {
    createPayment(input: $input) {
      paymentId
      redirect {
        ...PaymentRedirectFields
      }
    }
  }
`;

/** Pays an accepted service quote; the API knows the amount and the provider. */
export const CREATE_QUOTATION_PAYMENT = gql`
  ${PAYMENT_REDIRECT_FRAGMENT}
  mutation CreateQuotationPayment(
    $quotationId: Int!
    $returnUrl: String!
    $provider: ChileanPaymentProvider! = MERCADOPAGO
  ) {
    createQuotationPayment(quotationId: $quotationId, returnUrl: $returnUrl, provider: $provider) {
      paymentId
      redirect {
        ...PaymentRedirectFields
      }
    }
  }
`;

/** Moves an order to its next shipping stage; `trackingInfo` only counts for SHIPPED. */
export const UPDATE_SHIPPING = gql`
  mutation UpdateShipping($input: UpdateShippingInput!) {
    updateShipping(input: $input) {
      id
      shippingStatus {
        id
        status
        trackingInfo
      }
    }
  }
`;
