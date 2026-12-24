import { DEACTIVATE_ACCOUNT, DELETE_ACCOUNT, REACTIVATE_ACCOUNT } from "@/graphql/auth/profile";
import useApiLanguage from "@/hooks/useApiLanguage";
import useAppRouter from "@/hooks/useAppRouter";
import useConfirm from "@/hooks/useConfirm";
import useSignOut from "@/hooks/useSignOut";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { forgetTrustedDevice } from "@/lib/trustedDevice";
import useAuthStore from "@/store/useAuthStore";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/settings/i18n";

/** Pauses the account, brings it back or deletes it. */
export default function useAccountActions() {
  const { t } = useTranslation(NAMESPACE);
  const variables = { language: useApiLanguage() };
  const confirm = useConfirm();
  const { goToTab } = useAppRouter();
  const { signOut } = useSignOut();
  const isPaused = useAuthStore((s) => s.seller?.isActive === false);
  const [busy, setBusy] = useState<"active" | "delete" | null>(null);

  const [deactivate] = useMutation(DEACTIVATE_ACCOUNT, { variables });
  const [reactivate] = useMutation(REACTIVATE_ACCOUNT, { variables });
  const [deleteAccount] = useMutation(DELETE_ACCOUNT, { variables });

  const setActive = async (isActive: boolean) => {
    setBusy("active");
    const isDone = await attempt(isActive ? reactivate : deactivate, t("account.title"));
    const { seller, refreshSeller } = useAuthStore.getState();
    if (isDone && seller) {
      await refreshSeller({ ...seller, isActive });
      showSuccess({ title: t(isActive ? "account.resumed" : "account.paused") });
    }
    setBusy(null);
  };

  const resume = () => setActive(true);

  const pause = async () => {
    const isSure = await confirm({
      title: t("account.pauseTitle"),
      message: t("account.pauseMessage"),
      confirmLabel: t("account.pauseConfirm"),
    });
    if (isSure) await setActive(false);
  };

  const remove = async () => {
    const isSure = await confirm({
      title: t("account.deleteTitle"),
      message: t("account.deleteMessage"),
      confirmLabel: t("account.deleteConfirm"),
      destructive: true,
    });
    if (!isSure) return;

    setBusy("delete");
    // The API says why when something is still pending: an order, a payment, a deal
    if (!(await attempt(deleteAccount, t("account.deleteFailed")))) {
      setBusy(null);
      return;
    }
    await forgetTrustedDevice();
    await signOut();
    goToTab("/(tabs)", () => setBusy(null));
    showSuccess({ title: t("account.deleted") });
  };

  return { isPaused, busy, pause, resume, remove };
}
