import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import MainButton from "@/components/Primitives/Button/MainButton";
import TextLink from "@/components/Primitives/Links/TextLink";
import useAppRouter from "@/hooks/useAppRouter";
import { useIsAuthenticated } from "@/store/useAuthStore";
import { Bell, BellOff, CheckCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useNotifications from "../hooks/useNotifications";
import { NAMESPACE } from "../i18n";
import { notificationRoute } from "../lib/notificationRoute";
import type { AppNotification } from "../types";
import NotificationItem from "../ui/NotificationItem";

export default function NotificationsScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const isAuthenticated = useIsAuthenticated();
  const list = useNotifications();
  const { notifications, filter, refetch } = list;
  const emptyKey = filter === "unread" ? "emptyUnread" : "empty";

  const open = (notification: AppNotification) => {
    if (!notification.isRead) list.markRead(notification.id);
    const route = notificationRoute(notification);
    if (route) navigate(route);
  };

  return (
    <MainLayout refresh={isAuthenticated ? { refreshing: list.refreshing, onRefresh: refetch } : undefined}>
      <GradientHeader icon={Bell} tone="teal" title={t("title")} subtitle={t("subtitle")} />
      <PageBody className="gap-3">
        {isAuthenticated ? (
          <SegmentedTabs
            options={[
              { value: "all", label: t("filters.all") },
              { value: "unread", label: t("filters.unread") },
            ]}
            value={filter}
            onChange={list.changeFilter}
          />
        ) : null}
        {notifications.some(({ isRead }) => !isRead) ? (
          <TextLink
            label={t("markAllRead")}
            icon={CheckCheck}
            onPress={list.markAllRead}
            disabled={list.markingAll}
            className="mx-1 self-end"
          />
        ) : null}
        {notifications.length > 0 ? (
          <ListGroup>
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onPress={() => open(notification)}
              />
            ))}
          </ListGroup>
        ) : (
          <ListPlaceholder
            loading={list.loading}
            error={list.error}
            errorTitle={t("loadError")}
            onRetry={refetch}
            empty={{
              icon: BellOff,
              title: t(`${emptyKey}.title`),
              description: t(`${emptyKey}.description`),
            }}
          />
        )}
        {list.hasMore ? (
          <MainButton
            text={t("loadMore")}
            variant="ghost"
            onPress={list.showMore}
            loading={list.loadingMore}
          />
        ) : null}
      </PageBody>
    </MainLayout>
  );
}
