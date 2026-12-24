import { gql } from "@apollo/client";

import { SELLER_NAME_FIELDS_FRAGMENT } from "../users/fragments";

// The API takes who is asking from the session. Booked here, paid to the provider on site.

const SERVICE_BOOKING_FIELDS_FRAGMENT = gql`
  fragment ServiceBookingFields on ServiceBooking {
    id
    serviceId
    clientId
    providerId
    scheduledDate
    scheduledTimeSlot
    agreedPrice
    status
    clientNotes
    cancellationReason
    service {
      id
      name
    }
  }
`;

export const GET_MY_SERVICE_BOOKINGS = gql`
  ${SERVICE_BOOKING_FIELDS_FRAGMENT}
  query GetMyServiceBookings($page: Int = 1, $pageSize: Int = 30) {
    myServiceBookings(page: $page, pageSize: $pageSize) {
      nodes {
        ...ServiceBookingFields
      }
    }
  }
`;

export const GET_MY_PROVIDER_BOOKINGS = gql`
  ${SERVICE_BOOKING_FIELDS_FRAGMENT}
  ${SELLER_NAME_FIELDS_FRAGMENT}
  query GetMyProviderBookings($page: Int = 1, $pageSize: Int = 30) {
    myProviderBookings(page: $page, pageSize: $pageSize) {
      nodes {
        ...ServiceBookingFields
        client {
          ...SellerNameFields
        }
      }
    }
  }
`;

/** The API fills in the client, the provider and the starting price. */
export const ADD_SERVICE_BOOKING = gql`
  mutation AddServiceBooking($input: AddServiceBookingInput!) {
    addServiceBooking(input: $input) {
      id
    }
  }
`;

export const CANCEL_SERVICE_BOOKING = gql`
  ${SERVICE_BOOKING_FIELDS_FRAGMENT}
  mutation CancelServiceBooking($id: ID!, $reason: String!) {
    cancelServiceBooking(id: $id, reason: $reason) {
      ...ServiceBookingFields
    }
  }
`;

/** The provider confirms, starts or marks a no-show; services enforces the moves. */
export const UPDATE_SERVICE_BOOKING_STATUS = gql`
  ${SERVICE_BOOKING_FIELDS_FRAGMENT}
  mutation UpdateServiceBookingStatus($id: ID!, $status: String!) {
    updateServiceBooking(input: { id: $id, status: $status }) {
      ...ServiceBookingFields
    }
  }
`;

/** The provider closes the work; this is what awards the client's eco-points. */
export const COMPLETE_SERVICE_BOOKING = gql`
  ${SERVICE_BOOKING_FIELDS_FRAGMENT}
  mutation CompleteServiceBooking($id: ID!) {
    completeServiceBooking(id: $id) {
      ...ServiceBookingFields
    }
  }
`;
