import { REQUEST_PASSWORD_RESET } from "@/graphql/auth/profile";
import useApiLanguage from "@/hooks/useApiLanguage";
import { errorMessage } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { showError } from "@/lib/toast";
import { sanitizeEmail, sanitizeOnSubmit } from "@/utils/inputSanitize";
import { isEmailValid } from "@/utils/regexValidations";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

/** Emails a password-reset link; an address with no account gets the same answer on purpose. */
export default function useForgotPassword() {
  const { t } = useTranslation(NAMESPACE);
  const language = useApiLanguage();

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [requestReset, { loading }] = useMutation(REQUEST_PASSWORD_RESET);

  const handleFieldChange = (value: string) => setEmail(sanitizeEmail(value));

  const handleSubmit = async () => {
    const address = sanitizeOnSubmit(email).toLowerCase();
    if (!isEmailValid(address)) {
      showError({ title: t("errorTitle"), message: t("emailError") });
      return;
    }

    try {
      await requestReset({ variables: { email: address, language } });
      setSent(true);
    } catch (err) {
      logger.error("[ForgotPassword] request failed:", err);
      showError({ title: t("errorTitle"), message: errorMessage(err) });
    }
  };

  return { email, sent, loading, handleFieldChange, handleSubmit };
}
