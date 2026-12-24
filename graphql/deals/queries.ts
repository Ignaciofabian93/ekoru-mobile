import { gql } from "@apollo/client";

import { SELLER_NAME_FIELDS_FRAGMENT } from "../users/fragments";

/** Sales and exchanges between people. */
export const DEAL_FIELDS = gql`
  ${SELLER_NAME_FIELDS_FRAGMENT}
  fragment DealFields on P2PDeal {
    id
    type
    status
    message
    compensationAmount
    compensationPayerId
    compensationSettledAt
    confirmationDeadline
    buyerConfirmedAt
    sellerConfirmedAt
    disputeReason
    cancelReason
    myPoints
    buyer {
      ...SellerNameFields
    }
    seller {
      ...SellerNameFields
    }
    product {
      id
      name
      images
      price
    }
    requestedProduct {
      id
      name
      images
      price
    }
    offeredProduct {
      id
      name
      images
      price
    }
  }
`;

export const MY_DEALS_AS_BUYER = gql`
  ${DEAL_FIELDS}
  query MyDealsAsBuyer {
    myDealsAsBuyer {
      ...DealFields
    }
  }
`;

export const MY_DEALS_AS_SELLER = gql`
  ${DEAL_FIELDS}
  query MyDealsAsSeller {
    myDealsAsSeller {
      ...DealFields
    }
  }
`;

/** Just enough to count the ones waiting for the viewer. */
export const PENDING_DEALS = gql`
  query PendingDeals {
    myDealsAsBuyer {
      id
      status
      buyerConfirmedAt
    }
    myDealsAsSeller {
      id
      status
      sellerConfirmedAt
    }
  }
`;

/** What the server decides on: from which gap an exchange takes cash, and the least each one earns. */
export const P2P_DEAL_SETTINGS = gql`
  query P2PDealSettings {
    p2pDealSettings {
      compensationThresholdClp
      completionPoints
    }
  }
`;

export const MY_P2P_REPUTATION = gql`
  query MyP2PReputation {
    myP2PReputation {
      blockedUntil
    }
  }
`;
