import { gql } from "@apollo/client";

/** Works without an account too; with one, the place can be released later. */
export const REGISTER_FOR_COMMUNITY_EVENT = gql`
  mutation RegisterForCommunityEvent($input: RegisterForCommunityEventInput!) {
    registerForCommunityEvent(input: $input) {
      id
    }
  }
`;

export const CANCEL_MY_EVENT_REGISTRATION = gql`
  mutation CancelMyEventRegistration($id: Int!) {
    cancelMyCommunityEventRegistration(id: $id)
  }
`;
