import { gql } from "@apollo/client";

// The client asks, the provider prices, the client accepts and pays through Mercado Pago.

const QUOTATION_FIELDS_FRAGMENT = gql`
  fragment QuotationFields on Quotation {
    id
    title
    description
    estimatedPrice
    finalPrice
    estimatedDuration
    status
    clientNotes
    providerNotes
    declineReason
    paidAt
    createdAt
    service {
      id
      name
    }
  }
`;

export const GET_MY_QUOTATIONS = gql`
  ${QUOTATION_FIELDS_FRAGMENT}
  query GetMyQuotations($page: Int = 1, $pageSize: Int = 30) {
    myQuotations(page: $page, pageSize: $pageSize) {
      nodes {
        ...QuotationFields
      }
    }
  }
`;

export const GET_MY_PROVIDER_QUOTATIONS = gql`
  ${QUOTATION_FIELDS_FRAGMENT}
  query GetMyProviderQuotations($page: Int = 1, $pageSize: Int = 30) {
    myProviderQuotations(page: $page, pageSize: $pageSize) {
      nodes {
        ...QuotationFields
      }
    }
  }
`;

/** The client's request. The subgraph sets the provider (the service's seller); no price is sent. */
export const ADD_QUOTATION = gql`
  mutation AddQuotation($input: AddQuotationInput!) {
    addQuotation(input: $input) {
      id
    }
  }
`;

/** The provider's reply: price, duration and terms. Provider-only server-side. */
export const UPDATE_QUOTATION = gql`
  ${QUOTATION_FIELDS_FRAGMENT}
  mutation UpdateQuotation($input: UpdateQuotationInput!) {
    updateQuotation(input: $input) {
      ...QuotationFields
    }
  }
`;

export const ACCEPT_QUOTATION = gql`
  ${QUOTATION_FIELDS_FRAGMENT}
  mutation AcceptQuotation($id: ID!) {
    acceptQuotation(id: $id) {
      ...QuotationFields
    }
  }
`;

export const DECLINE_QUOTATION = gql`
  ${QUOTATION_FIELDS_FRAGMENT}
  mutation DeclineQuotation($id: ID!, $reason: String) {
    declineQuotation(id: $id, reason: $reason) {
      ...QuotationFields
    }
  }
`;
