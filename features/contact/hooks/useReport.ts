import { REPORT_CONTENT } from "@/graphql/contact/mutations";
import useAppRouter from "@/hooks/useAppRouter";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import type { ListingType } from "@/types/general";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

export const REASONS = ["SCAM", "PROHIBITED", "MISLEADING", "INAPPROPRIATE", "SPAM", "OTHER"] as const;

export type ReportTarget = ListingType | "SELLER";

/** Flags a listing or a seller for EKORU's moderators. */
export default function useReport(targetType: ReportTarget, targetId: string) {
  const { t } = useTranslation(NAMESPACE);
  const { back } = useAppRouter();
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null);
  const [details, setDetails] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [report] = useMutation(REPORT_CONTENT);

  const text = details.trim();
  // "Other" says nothing by itself.
  const canSend = reason === "OTHER" ? text !== "" : reason !== null;

  const send = async () => {
    setIsSending(true);
    const input = { targetType, targetId, reason, details: text || null };
    const isSent = await attempt(() => report({ variables: { input } }), t("error.title"), t("report.error"));
    if (!isSent) {
      setIsSending(false);
      return;
    }
    showSuccess({ title: t("report.sent"), message: t("report.sentHint") });
    back("/(tabs)", () => setIsSending(false));
  };

  return { reason, setReason, details, setDetails, canSend, isSending, send };
}
