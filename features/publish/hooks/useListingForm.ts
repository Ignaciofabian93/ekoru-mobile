import { showError } from "@/lib/toast";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MIN_DESCRIPTION } from "../constants/form";
import { NAMESPACE } from "../i18n";
import type { AnyListingForm, FormErrors, ListingValues, StepProps } from "../types";

type Field = keyof ListingValues;

/** The values of a listing's form and what is wrong with them. */
export default function useListingForm({ rules }: AnyListingForm, initialValues: ListingValues) {
  const { t } = useTranslation(NAMESPACE);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors<ListingValues>>({});

  const set: StepProps<ListingValues>["set"] = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  /** Whether those fields are right; it marks the ones that aren't, which may be off the screen. */
  const validate = (fields: Field[]): boolean => {
    const wrong = fields.filter((field) => rules[field]?.(values) === false);
    setErrors(
      Object.fromEntries(wrong.map((field) => [field, t(`feedback.${field}`, { min: MIN_DESCRIPTION })])),
    );
    if (wrong.length === 0) return true;
    showError({ title: t("feedback.missing") });
    return false;
  };

  return { values, errors, set, validate, clearErrors: () => setErrors({}) };
}
