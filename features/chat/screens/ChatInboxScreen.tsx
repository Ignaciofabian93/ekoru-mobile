import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout, PageBody } from "@/components/Layout";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import { ListGroup } from "@/components/Patterns/ListRow/ListRow";
import { MessageCircle } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useConversations from "../hooks/useConversations";
import ConversationRow from "../ui/ConversationRow";

export default function ChatInboxScreen() {
  const { t } = useTranslation();
  const { conversations, loading, refreshing, error, refetch } = useConversations();

  return (
    <MainLayout refresh={{ refreshing, onRefresh: refetch }}>
      <GradientHeader
        icon={MessageCircle}
        tone="teal"
        title={t("chat.title")}
        subtitle={t("chat.subtitle")}
      />
      <PageBody>
        {conversations.length > 0 ? (
          <ListGroup>
            {conversations.map((conversation) => (
              <ConversationRow key={conversation.id} conversation={conversation} />
            ))}
          </ListGroup>
        ) : (
          <ListPlaceholder
            loading={loading}
            error={error}
            errorTitle={t("chat.inboxFailed")}
            onRetry={refetch}
            empty={{ icon: MessageCircle, title: t("chat.emptyTitle"), description: t("chat.emptyBody") }}
          />
        )}
      </PageBody>
    </MainLayout>
  );
}
