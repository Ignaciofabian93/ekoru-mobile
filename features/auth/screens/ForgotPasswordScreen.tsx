import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import AuthLayout from "../ui/AuthLayout";
import ForgotPasswordForm from "../ui/ForgotPasswordForm";

/** Asks for the reset link; the new password is chosen on the web, where the link leads. */
export default function ForgotPasswordScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { dismissTo } = useAppRouter();

  return (
    <AuthLayout
      subtitle={t("forgotSubtitle")}
      prompt={{ question: t("hasAccount"), action: t("signIn"), onPress: () => dismissTo("/(auth)") }}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
