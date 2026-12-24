import Input from "@/components/Primitives/Input/Input";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { useTranslation } from "react-i18next";
import useRequestQuote from "../hooks/useRequestQuote";
import { NAMESPACE } from "../i18n";
import RequestCard from "./RequestCard";

interface QuoteFormProps {
  serviceId: string;
  serviceName: string;
  onClose: () => void;
}

export default function QuoteForm({ serviceId, ...card }: QuoteFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const { draft, update, submit, ...status } = useRequestQuote(serviceId);

  return (
    <RequestCard kind="quote" {...card} {...status} onSubmit={() => void submit()}>
      <Input
        label={t("detail.quote.subject")}
        placeholder={t("detail.quote.subjectPlaceholder")}
        value={draft.title}
        onChangeText={(title) => update("title", title)}
        maxLength={120}
      />
      <TextArea
        label={t("detail.quote.description")}
        placeholder={t("detail.quote.descriptionPlaceholder")}
        value={draft.description}
        onChangeText={(description) => update("description", description)}
        maxLength={2000}
      />
      <TextArea
        label={t("detail.quote.notes")}
        placeholder={t("detail.quote.notesPlaceholder")}
        value={draft.notes}
        onChangeText={(notes) => update("notes", notes)}
        maxLength={500}
      />
    </RequestCard>
  );
}
