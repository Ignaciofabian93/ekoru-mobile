import { REGISTER_BUSINESS, REGISTER_PERSON } from "@/graphql/auth/register";
import { CURRENT_TERMS_VERSION } from "@/graphql/legal/terms";
import useApiLanguage from "@/hooks/useApiLanguage";
import useAppRouter from "@/hooks/useAppRouter";
import { errorMessage } from "@/lib/errors";
import { showError, showSuccess } from "@/lib/toast";
import type { BusinessType, SellerType } from "@/types/enums";
import { sanitizeEmail, sanitizeInput, sanitizeOnSubmit } from "@/utils/inputSanitize";
import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

/** Bounds of the message a business writes for EKORU's review, the same as the API's. */
export const APPLICATION_MESSAGE_MIN = 50;
export const APPLICATION_MESSAGE_MAX = 3000;

const INITIAL_VALUES = {
  sellerType: "PERSON" as SellerType,
  businessType: "RETAIL" as BusinessType,
  businessName: "",
  displayName: "",
  applicationMessage: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export type RegisterValues = typeof INITIAL_VALUES;
export type RegisterField = keyof RegisterValues;

const SANITIZE: Partial<Record<RegisterField, (value: string) => string>> = {
  businessName: sanitizeInput,
  displayName: sanitizeInput,
  firstName: sanitizeInput,
  lastName: sanitizeInput,
  email: sanitizeEmail,
};

const REQUIRED = {
  person: ["firstName", "email", "password", "confirmPassword"],
  business: ["businessType", "businessName", "displayName", "email", "password", "confirmPassword"],
} as const satisfies Record<string, RegisterField[]>;

export default function useRegister() {
  const { dismissTo } = useAppRouter();
  const { t } = useTranslation(NAMESPACE);
  const language = useApiLanguage();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [termsAccepted, setTermsAccepted] = useState(false);
  // A business can't sign in until EKORU approves it, so the form ends by saying where we will write.
  const [applicationSentTo, setApplicationSentTo] = useState<string | null>(null);

  // The API refuses a version of the terms that is no longer in force.
  const { data: termsData } = useQuery<{ currentTerms: { version: number } | null }>(CURRENT_TERMS_VERSION, {
    fetchPolicy: "network-only",
  });

  const fail = (message: string) => showError({ title: t("errorTitle"), message });
  const onError = (error: Error) => fail(errorMessage(error));

  const [registerPerson, { loading: loadingPerson }] = useMutation(REGISTER_PERSON, {
    onCompleted: () => {
      showSuccess({ title: t("successTitle"), message: t("registerSuccess") });
      dismissTo("/(auth)");
    },
    onError,
    fetchPolicy: "no-cache",
  });

  const [registerBusiness, { loading: loadingBusiness }] = useMutation(REGISTER_BUSINESS, {
    onCompleted: () => setApplicationSentTo(values.email),
    onError,
    fetchPolicy: "no-cache",
  });

  const isBusiness = values.sellerType !== "PERSON";
  const hasRequired = REQUIRED[isBusiness ? "business" : "person"].every((field) => values[field]);
  const isMessageValid = !isBusiness || values.applicationMessage.trim().length >= APPLICATION_MESSAGE_MIN;

  const handleFieldChange = ({ name, value }: { name: string; value: string }) =>
    setValues((prev) =>
      name in prev ? { ...prev, [name]: SANITIZE[name as RegisterField]?.(value) ?? value } : prev,
    );

  const handleRegister = async () => {
    if (!termsAccepted) return fail(t("termsRequired"));
    if (!hasRequired) return fail(t("registerFieldsRequired"));
    if (!isMessageValid) return fail(t("applicationMessageTooShort", { min: APPLICATION_MESSAGE_MIN }));
    if (values.password !== values.confirmPassword) return fail(t("passwordMismatch"));

    const { sellerType, email, password } = values;
    const account = {
      sellerType,
      email,
      password,
      acceptedTermsVersion: termsData?.currentTerms?.version,
    };

    if (isBusiness) {
      const input = {
        ...account,
        businessType: values.businessType,
        businessName: sanitizeOnSubmit(values.businessName),
        displayName: sanitizeOnSubmit(values.displayName),
        // Only trimmed: its line breaks reach the email to EKORU.
        applicationMessage: values.applicationMessage.trim(),
      };
      await registerBusiness({ variables: { input, language } });
    } else {
      const input = {
        ...account,
        firstName: sanitizeOnSubmit(values.firstName),
        lastName: sanitizeOnSubmit(values.lastName),
      };
      await registerPerson({ variables: { input, language } });
    }
  };

  return {
    ...values,
    isBusiness,
    handleFieldChange,
    termsAccepted,
    setTermsAccepted,
    applicationSentTo,
    handleRegister,
    loading: loadingPerson || loadingBusiness,
  };
}
