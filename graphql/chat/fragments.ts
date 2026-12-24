import { gql } from "@apollo/client";

import { SELLER_NAME_FIELDS_FRAGMENT } from "../users/fragments";

export const CONVERSATION_MESSAGE_FIELDS = gql`
  fragment ConversationMessageFields on ConversationMessage {
    id
    kind
    body
    masked
    mine
    createdAt
  }
`;

/** A thread: the other person, the item it is about and the last message. */
export const CONVERSATION_FIELDS = gql`
  ${CONVERSATION_MESSAGE_FIELDS}
  ${SELLER_NAME_FIELDS_FRAGMENT}
  fragment ConversationFields on Conversation {
    id
    itemType
    myRole
    status
    blockedByMe
    unreadCount
    lastMessageAt
    lastMessage {
      ...ConversationMessageFields
    }
    counterpart {
      ...SellerNameFields
    }
    product {
      id
      name
    }
    storeProduct {
      id
      name
    }
    service {
      id
      name
    }
  }
`;
