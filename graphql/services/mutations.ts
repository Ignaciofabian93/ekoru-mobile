import { gql } from "@apollo/client";

export const ADD_SERVICE = gql`
  mutation AddService($input: AddServiceInput!) {
    addService(input: $input) {
      id
      name
    }
  }
`;

/** Answers what it can change, so that every screen showing the service follows. */
export const UPDATE_SERVICE = gql`
  mutation UpdateService($input: UpdateServiceInput!) {
    updateService(input: $input) {
      id
      name
      description
      pricingType
      basePrice
      priceRange
      duration
      images
      displayImage
    }
  }
`;

export const TOGGLE_SERVICE_ACTIVE = gql`
  mutation ToggleServiceActive($id: ID!) {
    toggleServiceActive(id: $id) {
      id
      isActive
    }
  }
`;

export const DELETE_SERVICE = gql`
  mutation DeleteService($id: ID!) {
    deleteService(id: $id) {
      id
    }
  }
`;

export const TOGGLE_SERVICE_LIKE = gql`
  mutation ToggleServiceLike($serviceId: ID!) {
    toggleServiceLike(serviceId: $serviceId) {
      id
      isLiked
    }
  }
`;
