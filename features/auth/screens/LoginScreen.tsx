import useAppRouter from "@/hooks/useAppRouter";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import AuthLayout from "../ui/AuthLayout";
import LoginForm from "../ui/LoginForm";

export default function LoginScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();

  return (
    <AuthLayout
      subtitle={t("loginSubtitle")}
      prompt={{
        question: t("noAccount"),
        action: t("signUp"),
        onPress: () => navigate("/(auth)/register"),
      }}
      canSkip
    >
      <LoginForm />
    </AuthLayout>
  );
}
