import { uploadProductImage } from "@/api/images";
import useAppRouter from "@/hooks/useAppRouter";
import useStepBack from "@/hooks/useStepBack";
import { attempt } from "@/lib/errors";
import { showSuccess } from "@/lib/toast";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import type { AnyListingForm } from "../types";
import useListingForm from "./useListingForm";

/** The steps, values and submission of a new listing. */
export default function useCreateListing(form: AnyListingForm) {
  const { t } = useTranslation(NAMESPACE);
  const { goToTab } = useAppRouter();
  const { values, errors, set, validate, clearErrors } = useListingForm(form, form.initialValues);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPublishing, setIsPublishing] = useState(false);
  const [add] = useMutation(form.add);

  const step = form.steps[stepIndex];
  const isLastStep = stepIndex === form.steps.length - 1;

  const send = async () => {
    const uploaded = await Promise.all(values.images.map((uri) => uploadProductImage(uri)));
    const images = uploaded.map(({ key }) => key);
    await add({ variables: { input: form.toInput(values, images) } });
  };

  const publish = async () => {
    setIsPublishing(true);
    if (!(await attempt(send, t("feedback.failed")))) {
      setIsPublishing(false);
      return;
    }
    showSuccess({ title: t("feedback.published") });
    goToTab("/(tabs)", () => setIsPublishing(false));
  };

  const next = async () => {
    if (!validate(step.fields)) return;
    if (isLastStep) await publish();
    else setStepIndex(stepIndex + 1);
  };

  const back = () => {
    if (isPublishing) return;
    clearErrors();
    setStepIndex(stepIndex - 1);
  };
  useStepBack(stepIndex > 0, back);

  return { step, stepIndex, isLastStep, values, errors, isPublishing, set, next, back };
}
