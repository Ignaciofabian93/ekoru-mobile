import { uploadProductImage } from "@/api/images";
import { ACCEPT_DEAL, CANCEL_DEAL, CONFIRM_DEAL, DECLINE_DEAL } from "@/graphql/deals/mutations";
import { MY_DEALS_AS_BUYER, MY_DEALS_AS_SELLER } from "@/graphql/deals/queries";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const OPTIONS = { refetchQueries: [{ query: MY_DEALS_AS_BUYER }, { query: MY_DEALS_AS_SELLER }] };

/** What each party can do with a deal. */
export default function useDealActions() {
  const { t } = useTranslation(NAMESPACE);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [accept] = useMutation(ACCEPT_DEAL, OPTIONS);
  const [decline] = useMutation(DECLINE_DEAL, OPTIONS);
  const [confirm] = useMutation(CONFIRM_DEAL, OPTIONS);
  const [cancel] = useMutation(CANCEL_DEAL, OPTIONS);

  const run = async (id: number, action: () => Promise<unknown>, doneMessage?: string) => {
    setBusyId(id);
    const isDone = await attempt(action, t("genericError"));
    setBusyId(null);
    if (isDone && doneMessage) showSuccess({ message: doneMessage });
  };

  return {
    busyId,
    acceptDeal: (id: number) => run(id, () => accept({ variables: { id } }), t("toastAccepted")),
    declineDeal: (id: number) => run(id, () => decline({ variables: { id } })),
    cancelDeal: (id: number) => run(id, () => cancel({ variables: { id } })),
    /** Whoever gets an item sends its photo, and whoever gets cash says so: the server asks for both. */
    confirmDeal: (id: number, photoUri?: string, compensationSettled?: boolean) =>
      run(
        id,
        async () => {
          const evidenceUrl = photoUri ? (await uploadProductImage(photoUri)).imageUrl : undefined;
          await confirm({ variables: { id, evidenceUrl, compensationSettled } });
        },
        t("toastConfirmed"),
      ),
  };
}
