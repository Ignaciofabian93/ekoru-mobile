import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import TextLink from "@/components/Primitives/Links/TextLink";
import useAppRouter from "@/hooks/useAppRouter";
import { isEmailValid } from "@/utils/regexValidations";
import { ArrowRight, Lock, Mail } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useLogin from "../hooks/useLogin";
import { NAMESPACE } from "../i18n";
import LoginCodeForm from "./LoginCodeForm";

export default function LoginForm() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const login = useLogin();
  const { email, password, loading, handleFieldChange } = login;

  if (login.step === "code") {
    return (
      <LoginCodeForm
        code={login.code}
        onCodeChange={login.setCode}
        onSubmit={login.handleVerifyCode}
        onResend={login.handleResend}
        onBack={login.backToPassword}
        notice={login.notice}
        loading={loading}
        resending={login.resending}
        resendIn={login.resendIn}
      />
    );
  }

  return (
    <View className="flex flex-col gap-5">
      <Input
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        value={email}
        onChangeText={(value) => handleFieldChange({ name: "email", value })}
        type="email"
        leftIcon={Mail}
        errorMessage={email && !isEmailValid(email) ? t("emailError") : undefined}
      />
      <Input
        label={t("password")}
        placeholder={t("passwordPlaceholder")}
        value={password}
        onChangeText={(value) => handleFieldChange({ name: "password", value })}
        type="password"
        leftIcon={Lock}
      />
      <TextLink
        label={t("forgotPassword")}
        onPress={() => navigate("/(auth)/forgot-password")}
        className="-mt-2 self-end"
      />
      <MainButton
        text={t("login")}
        onPress={login.handleLogin}
        rightIcon={ArrowRight}
        loading={loading}
        size="lg"
        fullWidth
      />
    </View>
  );
}
