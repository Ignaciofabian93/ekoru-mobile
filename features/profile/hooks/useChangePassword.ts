import { Login } from "@/api/auth/login";
import { UPDATE_PASSWORD } from "@/graphql/auth/profile";
import useApiLanguage from "@/hooks/useApiLanguage";
import useAppRouter from "@/hooks/useAppRouter";
import useSignOut from "@/hooks/useSignOut";
import { attempt } from "@/lib/errors";
import { showError, showSuccess } from "@/lib/toast";
import useAuthStore from "@/store/useAuthStore";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/changePassword/i18n";

export default function useChangePassword() {
  const { back, replace } = useAppRouter();
  const { t } = useTranslation(NAMESPACE);
  const language = useApiLanguage();
  const seller = useAuthStore((s) => s.seller);
  const setSession = useAuthStore((s) => s.setSession);
  const { signOut } = useSignOut();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [updatePassword, { loading }] = useMutation(UPDATE_PASSWORD);

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showError({ title: t("errorTitle"), message: t("error_fillFields") });
      return;
    }
    if (newPassword !== confirmPassword) {
      showError({ title: t("errorTitle"), message: t("error_passwordMismatch") });
      return;
    }

    const variables = { currentPassword, newPassword, language };
    const isUpdated = await attempt(() => updatePassword({ variables }), t("errorTitle"), t("errorMessage"));
    if (!isUpdated) return;

    // The change closes every session, so sign in again to stay in on this phone
    const answer = seller?.email
      ? await Login({ email: seller.email, password: newPassword }).catch(() => null)
      : null;
    const renewed = answer && !answer.twoFactorRequired ? answer : null;

    showSuccess({ title: t("savedTitle"), message: t("successMessage") });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    if (seller && renewed?.token) {
      await setSession(renewed.token, seller, renewed.refreshToken);
      back();
      return;
    }

    // Without a new session this one ends within minutes: ask for the password now
    await signOut();
    replace("/(auth)");
  };

  return {
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    handleSubmit,
  };
}
