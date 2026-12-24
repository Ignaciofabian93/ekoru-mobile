import MainButton from "@/components/Primitives/Button/MainButton";
import type { ListingType } from "@/types/general";
import { MessageCircle } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useStartConversation from "../hooks/useStartConversation";

interface ContactButtonProps {
  itemType: ListingType;
  itemId: number | string;
  /** The other side of a deal: the item may be the writer's own. */
  counterpartId?: string;
  /** Off, it goes in a row with other buttons. */
  fullWidth?: boolean;
}

/** Opens the chat about a listing: contact details stay private until there is a deal. */
export default function ContactButton({
  itemType,
  itemId,
  counterpartId,
  fullWidth = true,
}: ContactButtonProps) {
  const { t } = useTranslation();
  const { start, loading } = useStartConversation();
  const owner = itemType === "SERVICE" ? "contactProvider" : "contactSeller";

  return (
    <MainButton
      text={t(`chat.${counterpartId ? "contactParty" : owner}`)}
      leftIcon={MessageCircle}
      variant="outline"
      size={counterpartId ? "sm" : "md"}
      fullWidth={fullWidth}
      loading={loading}
      onPress={() => void start({ itemType, itemId: Number(itemId), counterpartId })}
    />
  );
}
