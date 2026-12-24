import { gql } from "@apollo/client";

export const MY_NOTIFICATIONS = gql`
  query MyNotifications($page: Int, $pageSize: Int, $onlyUnread: Boolean) {
    myNotifications(page: $page, pageSize: $pageSize, onlyUnread: $onlyUnread) {
      nodes {
        id
        type
        title
        message
        isRead
        relatedId
        actionUrl
        createdAt
      }
      pageInfo {
        hasNextPage
      }
    }
  }
`;

export const UNREAD_NOTIFICATION_COUNT = gql`
  query UnreadNotificationCount {
    unreadNotificationCount
  }
`;
