import { ADD_QUOTATION, GET_MY_QUOTATIONS } from "@/graphql/services/quotations";
import { attempt } from "@/lib/errors";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

interface QuoteDraft {
  title: string;
  description: string;
  notes: string;
}

/** Describes a job to a provider, who replies with a price. */
export default function useRequestQuote(serviceId: string) {
  const { t } = useTranslation(NAMESPACE);
  const [draft, setDraft] = useState<QuoteDraft>({ title: "", description: "", notes: "" });
  const [isSent, setIsSent] = useState(false);
  const [addQuotation, { loading }] = useMutation(ADD_QUOTATION, {
    refetchQueries: [{ query: GET_MY_QUOTATIONS }],
  });

  const submit = async () => {
    const input = {
      serviceId: Number(serviceId),
      title: draft.title.trim(),
      description: draft.description.trim(),
      clientNotes: draft.notes.trim() || undefined,
    };
    setIsSent(await attempt(() => addQuotation({ variables: { input } }), t("detail.quote.errors.failed")));
  };

  return {
    draft,
    update: <K extends keyof QuoteDraft>(key: K, value: QuoteDraft[K]) =>
      setDraft((prev) => ({ ...prev, [key]: value })),
    isValid: draft.title.trim().length > 2 && draft.description.trim().length > 9,
    isSent,
    loading,
    submit,
  };
}
