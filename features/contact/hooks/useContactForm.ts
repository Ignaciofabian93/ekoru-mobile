import { logger } from "@/lib/logger";
import { showError, showSuccess } from "@/lib/toast";
import { sanitizeEmail, sanitizeInput, sanitizeOnSubmit } from "@/utils/inputSanitize";
import { isEmailValid } from "@/utils/regexValidations";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking } from "react-native";
import { sendContactMessage, type ContactMessage } from "../api/sendContactMessage";
import { SUPPORT_EMAIL } from "../constants/support";
import { NAMESPACE } from "../i18n";

const EMPTY: ContactMessage = { name: "", email: "", subject: "", message: "" };

export default function useContactForm() {
  const { t } = useTranslation(NAMESPACE);
  const [values, setValues] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const change = (name: keyof ContactMessage, value: string) =>
    setValues((prev) => ({
      ...prev,
      [name]: name === "email" ? sanitizeEmail(value) : sanitizeInput(value),
    }));

  /** What is wrong with the form, if anything. */
  const getError = () => {
    if (Object.values(values).some((value) => !value.trim())) return t("form.fieldsRequired");
    return isEmailValid(values.email) ? null : t("form.emailInvalid");
  };

  const writeEmail = () => {
    const { name, email, subject, message } = values;
    const body = encodeURIComponent(`${name}\n${email}\n\n${message}`);
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${body}`).catch(
      (error) => logger.warn("[contact] no mail app to open", error),
    );
  };

  const submit = async () => {
    const error = getError();
    if (error) {
      showError({ title: t("error.title"), message: error });
      return;
    }

    setLoading(true);
    try {
      await sendContactMessage({
        name: sanitizeOnSubmit(values.name),
        email: values.email,
        subject: sanitizeOnSubmit(values.subject),
        message: sanitizeOnSubmit(values.message),
      });
      showSuccess({ title: t("success.title"), message: t("success.message") });
      setValues(EMPTY);
    } catch (err) {
      logger.error("[contact] could not send the message", err);
      showError({ title: t("error.title"), message: t("error.message") });
      // The message is not lost: it goes on in the mail app.
      writeEmail();
    } finally {
      setLoading(false);
    }
  };

  return { values, change, submit, loading };
}
