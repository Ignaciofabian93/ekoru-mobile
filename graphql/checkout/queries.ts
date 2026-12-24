import { gql } from "@apollo/client";

import { SELLER_NAME_FIELDS_FRAGMENT } from "../users/fragments";

/** Each line has a `product` or a `storeProduct`. */
const ORDER_FIELDS_FRAGMENT = gql`
  fragment OrderFields on Order {
    id
    status
    total
    createdAt
    shippingStatus {
      id
      status
      trackingInfo
    }
    orderItems {
      id
      quantity
      product {
        id
        name
      }
      storeProduct {
        id
        name
      }
    }
  }
`;

/** The buyer's orders. */
export const GET_MY_ORDERS = gql`
  ${ORDER_FIELDS_FRAGMENT}
  query GetMyOrders($page: Int = 1, $pageSize: Int = 10) {
    getOrdersByBuyer(page: $page, pageSize: $pageSize) {
      nodes {
        ...OrderFields
        sellerId
      }
    }
  }
`;

/** `quotationId` comes instead of `orderId` when it pays an accepted service quote. */
export const GET_PAYMENT_STATUS = gql`
  query GetPaymentStatus($paymentId: ID!) {
    payment(id: $paymentId) {
      id
      status
      amount
      orderId
      quotationId
    }
  }
`;

/** The orders a seller received. "To deliver" is `status: PAID, stage: PREPARING`. */
export const GET_MY_SALES = gql`
  ${ORDER_FIELDS_FRAGMENT}
  ${SELLER_NAME_FIELDS_FRAGMENT}
  query GetMySales($page: Int = 1, $pageSize: Int = 10, $status: OrderStatus, $stage: ShippingStage) {
    getOrdersBySeller(page: $page, pageSize: $pageSize, status: $status, stage: $stage) {
      nodes {
        ...OrderFields
        shippingMethod
        shippingAddress {
          id
          recipientName
          phone
          countryId
          regionId
          cityId
          countyId
          street
          reference
        }
        buyer {
          ...SellerNameFields
          email
          phone
        }
      }
      pageInfo {
        hasNextPage
      }
    }
  }
`;

/** Revenue since `dateFrom`, and the paid orders still to deliver. */
export const GET_SALES_STATS = gql`
  query GetSalesStats($dateFrom: DateTime) {
    getSellerRevenueStats(dateFrom: $dateFrom) {
      totalRevenue
      completedCount
    }
    toDeliver: getOrdersBySeller(page: 1, pageSize: 1, status: PAID, stage: PREPARING) {
      pageInfo {
        totalCount
      }
    }
  }
`;
