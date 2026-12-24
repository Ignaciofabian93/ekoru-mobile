import { attempt } from "@/lib/errors";
import { useSeller } from "@/store/useAuthStore";
import type { SellerPreferences } from "@/types/user";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/settings/i18n";
import useSavePreferences from "./useSavePreferences";

/** A yes/no of the account: shows the change right away, and goes back if it could not be saved. */
export default function usePreferenceSwitch(preference: keyof SellerPreferences, title: string) {
  const { t } = useTranslation(NAMESPACE);
  const savePreferences = useSavePreferences();
  const saved = useSeller()?.preferences?.[preference] ?? false;
  const [pending, setPending] = useState<boolean | null>(null);

  const onChange = async (next: boolean) => {
    setPending(next);
    await attempt(() => savePreferences({ [preference]: next }), title, t("saveFailed"));
    setPending(null);
  };

  const isSaving = pending !== null;
  return { value: pending ?? saved, onChange, loading: isSaving, disabled: isSaving };
}
