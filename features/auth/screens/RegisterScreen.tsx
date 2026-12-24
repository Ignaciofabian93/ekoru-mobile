import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import AuthLayout from "../ui/AuthLayout";
import RegisterForm from "../ui/RegisterForm";

export default function RegisterScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { dismissTo } = useAppRouter();

  return (
    <AuthLayout
      subtitle={t("registerSubtitle")}
      prompt={{ question: t("hasAccount"), action: t("signIn"), onPress: () => dismissTo("/(auth)") }}
      canSkip
    >
      <RegisterForm />
    </AuthLayout>
  );
}
