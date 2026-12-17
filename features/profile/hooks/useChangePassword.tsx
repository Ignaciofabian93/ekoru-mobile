import { Login } from "@/api/auth/login";
import { UPDATE_PASSWORD } from "@/graphql/auth/profile";
import useUserSettings from "@/hooks/useUserSettings";
import { apiLanguage } from "@/i18n/locale";
import { showError, showSuccess } from "@/lib/toast";
import useAuthStore from "@/store/useAuthStore";
import { useMutation } from "@apollo/client/react";
import { type Href, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../ui/changePassword/i18n";

export default function useChangePassword() {
  const router = useRouter();
  const { t } = useTranslation(NAMESPACE);
  const { storedLanguage } = useUserSettings();
  const seller = useAuthStore((s) => s.seller);
  const setSession = useAuthStore((s) => s.setSession);
  const logout = useAuthStore((s) => s.logout);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [updatePassword, { loading }] = useMutation(UPDATE_PASSWORD);

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showError({ title: "Error", message: t("error_fillFields") });
      return;
    }
    if (newPassword !== confirmPassword) {
      showError({ title: "Error", message: t("error_passwordMismatch") });
      return;
    }

    try {
      await updatePassword({
        variables: {
          currentPassword,
          newPassword,
          language: apiLanguage(storedLanguage),
        },
      });
    } catch (e) {
      console.error("[Error while updating password]: ", e);
      showError({
        title: t("errorTitle"),
        message: t("errorMessage"),
      });
      return;
    }

    // A changed password signs every session out, this one included, so
    // anyone else who was in is out (USR-17). Sign in again with the new
    // password to keep this device in, as the web does. The open session
    // skips two-step verification (WEB-20); a challenge anyway counts as not
    // signed in.
    const answer = seller?.email
      ? await Login({ email: seller.email, password: newPassword }).catch(() => null)
      : null;
    const renewed = answer && !answer.twoFactorRequired ? answer : null;

    showSuccess({
      title: t("savedTitle"),
      message: t("successMessage"),
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    if (seller && renewed?.token) {
      await setSession(renewed.token, seller, renewed.refreshToken);
      router.back();
      return;
    }

    // Without a new session this one ends within minutes: ask for the new
    // password now instead of failing on the next tap.
    await logout();
    router.replace("/(auth)" as Href);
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
