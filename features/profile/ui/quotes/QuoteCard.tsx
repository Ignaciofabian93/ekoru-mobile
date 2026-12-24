import RecordCard, { RecordActions, RecordField } from "@/components/Cards/RecordCard/RecordCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { Check, CreditCard, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type useQuotations from "../../hooks/useQuotations";
import { NAMESPACE } from "../../i18n";
import { isPayable, QUOTATION_TONE, quotedPrice, type Quotation } from "../../utils/quotations";
import ReplyForm from "./ReplyForm";

interface QuoteCardProps {
  quotation: Quotation;
  /** Seen from the provider's side. */
  isReceived: boolean;
  quotes: ReturnType<typeof useQuotations>;
}

export default function QuoteCard({ quotation, isReceived, quotes }: QuoteCardProps) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { status, paidAt, service } = quotation;
  const price = quotedPrice(quotation);

  return (
    <RecordCard
      title={quotation.title}
      status={{
        label: paidAt ? t("quotes.paid") : t(`quotes.status.${status}`),
        tone: QUOTATION_TONE[status],
      }}
    >
      <Text size="sm" color="secondary">
        {[service?.name, formatDate(quotation.createdAt, i18n.language)].filter(Boolean).join(" · ")}
      </Text>
      <Text size="sm" className="leading-5">
        {quotation.description}
      </Text>
      <RecordField label={t("quotes.clientNotes")} value={quotation.clientNotes} />

      {price !== null ? (
        <View className="flex flex-row items-center justify-between border-t border-border-light pt-2.5">
          <Text size="sm" color="secondary">
            {t("quotes.quotedPrice")}
          </Text>
          <Text weight="bold" color="primary">
            {formatPrice(price)}
          </Text>
        </View>
      ) : null}
      <RecordField label={t("quotes.providerNotes")} value={quotation.providerNotes} />
      <RecordField label={t("quotes.declineReason")} value={quotation.declineReason} />
      {paidAt ? (
        <Text size="sm" color="secondary">
          {t("quotes.paidOn", { date: formatDate(paidAt, i18n.language) })}
        </Text>
      ) : null}

      {isReceived && status === "PENDING" ? (
        <ReplyForm quotation={quotation} busy={quotes.busy} onSend={(reply) => void quotes.respond(reply)} />
      ) : null}
      {isReceived ? null : <ClientActions quotation={quotation} price={price} quotes={quotes} />}
    </RecordCard>
  );
}

interface ClientActionsProps extends Pick<QuoteCardProps, "quotation" | "quotes"> {
  price: number | null;
}

/** Once there is a price, the client accepts or declines it; once accepted, they pay it. */
function ClientActions({ quotation, price, quotes }: ClientActionsProps) {
  const { t } = useTranslation(NAMESPACE);
  const { id, status } = quotation;

  if (status === "PENDING" && price === null) {
    return (
      <Text size="sm" color="secondary">
        {t("quotes.awaitingProvider")}
      </Text>
    );
  }

  if (status === "PENDING") {
    return (
      <RecordActions>
        <MainButton
          text={t("quotes.accept")}
          leftIcon={Check}
          size="sm"
          disabled={quotes.busy}
          onPress={() => void quotes.accept(id)}
        />
        <MainButton
          text={t("quotes.decline")}
          leftIcon={X}
          size="sm"
          variant="outline"
          disabled={quotes.busy}
          onPress={() => void quotes.decline(id)}
        />
      </RecordActions>
    );
  }

  if (!isPayable(quotation) || price === null) return null;

  return (
    <>
      <MainButton
        text={t("quotes.pay", { amount: formatPrice(price) })}
        leftIcon={CreditCard}
        loading={quotes.payingId === id}
        disabled={quotes.payingId !== null}
        onPress={() => void quotes.pay(id)}
        fullWidth
      />
      <Text size="sm" color="secondary">
        {t("quotes.payHint")}
      </Text>
    </>
  );
}
