import { CANCEL_DEAL, DISPUTE_DEAL } from "@/graphql/deals/mutations";
import useAppRouter from "@/hooks/useAppRouter";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

/** What can be done about it: end the deal, or have EKORU look into it. */
export const SOLUTIONS = ["cancel", "dispute"] as const;

/** Tells what went wrong with an accepted deal. */
export default function useDealProblem(id: number) {
  const { t } = useTranslation(NAMESPACE);
  const { back } = useAppRouter();
  const [solution, setSolution] = useState<(typeof SOLUTIONS)[number]>("cancel");
  const [reason, setReason] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [cancel] = useMutation(CANCEL_DEAL);
  const [dispute] = useMutation(DISPUTE_DEAL);

  const send = async () => {
    setIsSending(true);
    const solve = solution === "cancel" ? cancel : dispute;
    const isSent = await attempt(
      () => solve({ variables: { id, reason: reason.trim() } }),
      t("genericError"),
    );
    if (!isSent) {
      setIsSending(false);
      return;
    }
    showSuccess({ title: t(`problem.${solution}Done`) });
    back("/(deals)", () => setIsSending(false));
  };

  return { solution, setSolution, reason, setReason, canSend: reason.trim() !== "", isSending, send };
}
