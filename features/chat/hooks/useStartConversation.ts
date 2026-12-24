import { START_CONVERSATION } from "@/graphql/chat/mutations";
import useAppRouter from "@/hooks/useAppRouter";
import useRequireAuth from "@/hooks/useRequireAuth";
import { attempt } from "@/lib/errors";
import type { ListingType } from "@/types/general";
import { useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { threadRoute } from "../utils";

interface StartConversationArgs {
  itemType: ListingType;
  itemId: number;
  /** For the item's owner, who writes from a deal or a booking. */
  counterpartId?: string | null;
}

/** Opens the thread about an item. */
export default function useStartConversation() {
  const { t } = useTranslation();
  const { navigate } = useAppRouter();
  const { requireAuth } = useRequireAuth();
  const [mutate, { loading }] = useMutation<{ startConversation: { id: number } }>(START_CONVERSATION);

  const start = async ({ counterpartId = null, ...item }: StartConversationArgs) => {
    if (!requireAuth()) return;
    await attempt(async () => {
      const { data } = await mutate({ variables: { ...item, counterpartId } });
      if (data) navigate(threadRoute(data.startConversation.id));
    }, t("chat.startFailed"));
  };

  return { start, loading };
}
