import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import Input from "@/components/Primitives/Input/Input";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { isEmailValid } from "@/utils/regexValidations";
import { textFieldProps } from "@/utils/textFieldProps";
import { Mail, Send, User } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useContactForm from "../hooks/useContactForm";
import { NAMESPACE } from "../i18n";

export default function ContactForm() {
  const { t } = useTranslation(NAMESPACE, { keyPrefix: "form" });
  const { values, change, submit, loading } = useContactForm();
  const form = { t, values, onChange: change };
  const isEmailWrong = values.email.length > 0 && !isEmailValid(values.email);

  return (
    <SectionCard>
      <Input {...textFieldProps("name", form)} leftIcon={User} autoCapitalize="words" />
      <Input
        {...textFieldProps("email", form)}
        type="email"
        leftIcon={Mail}
        errorMessage={isEmailWrong ? t("emailError") : undefined}
      />
      <Input {...textFieldProps("subject", form)} />
      <TextArea {...textFieldProps("message", form)} maxLength={1000} />
      <MainButton
        text={t("submit")}
        loadingText={t("submitting")}
        loading={loading}
        onPress={submit}
        rightIcon={Send}
        fullWidth
      />
    </SectionCard>
  );
}
