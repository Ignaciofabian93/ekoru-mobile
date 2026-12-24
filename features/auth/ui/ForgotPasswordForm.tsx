import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import { isEmailValid } from "@/utils/regexValidations";
import { ArrowRight, Mail, MailCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useForgotPassword from "../hooks/useForgotPassword";
import { NAMESPACE } from "../i18n";

export default function ForgotPasswordForm() {
  const { t } = useTranslation(NAMESPACE);
  const { email, sent, loading, handleFieldChange, handleSubmit } = useForgotPassword();

  // The same answer for every address: saying "no such account" would tell who has one.
  if (sent) {
    return (
      <EmptyState
        icon={MailCheck}
        title={t("resetSentTitle")}
        description={t("resetSentBody")}
        className="px-0 py-4"
      />
    );
  }

  return (
    <View className="flex flex-col gap-5">
      <Text color="secondary" className="leading-5.5">
        {t("forgotPasswordIntro")}
      </Text>
      <Input
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        value={email}
        onChangeText={handleFieldChange}
        type="email"
        leftIcon={Mail}
        errorMessage={email && !isEmailValid(email) ? t("emailError") : undefined}
      />
      <MainButton
        text={t("sendResetLink")}
        onPress={handleSubmit}
        rightIcon={ArrowRight}
        loading={loading}
        size="lg"
        fullWidth
      />
    </View>
  );
}
