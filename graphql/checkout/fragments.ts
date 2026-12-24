import { gql } from "@apollo/client";

/** Webpay takes a form POST (token + url); Khipu and Mercado Pago, a plain URL. */
export const PAYMENT_REDIRECT_FRAGMENT = gql`
  fragment PaymentRedirectFields on PaymentRedirect {
    ... on WebpayRedirect {
      kind
      url
      token
    }
    ... on ExternalRedirect {
      kind
      url
    }
  }
`;
