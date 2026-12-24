import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import StepIndicator from "@/components/Patterns/StepIndicator/StepIndicator";
import StepTransition from "@/components/Patterns/StepIndicator/StepTransition";
import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import MainButton from "@/components/Primitives/Button/MainButton";
import useAppRouter from "@/hooks/useAppRouter";
import useStepBack from "@/hooks/useStepBack";
import { textFieldProps } from "@/utils/textFieldProps";
import { ArrowRight, MailCheck } from "lucide-react-native";
import { createElement, useState, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useRegister, { APPLICATION_MESSAGE_MIN, type RegisterField } from "../hooks/useRegister";
import { NAMESPACE } from "../i18n";
import { getRegisterErrors, REGISTER_STEPS, type RegisterStep } from "../utils/registerErrors";
import AccountTypeStep from "./register/AccountTypeStep";
import DetailsStep from "./register/DetailsStep";
import SecurityStep from "./register/SecurityStep";
import type { RegisterStepProps } from "./register/types";

const STEP_FORM: Record<RegisterStep, ComponentType<RegisterStepProps>> = {
  accountType: AccountTypeStep,
  details: DetailsStep,
  security: SecurityStep,
};

/** Checked while they are typed; the rest, once someone tries to go on. */
const LIVE_FIELDS: RegisterField[] = ["email", "password", "confirmPassword"];

export default function RegisterForm() {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const { goToTab } = useAppRouter();
  const form = useRegister();
  const [stepIndex, setStepIndex] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const step = REGISTER_STEPS[stepIndex];
  const isLastStep = stepIndex === REGISTER_STEPS.length - 1;
  const errors = getRegisterErrors(step, form);

  const goTo = (index: number) => {
    setShowErrors(false);
    setStepIndex(index);
  };
  const back = () => {
    if (!form.loading) goTo(stepIndex - 1);
  };
  useStepBack(stepIndex > 0 && !form.applicationSentTo, back);

  if (form.applicationSentTo) {
    return (
      <EmptyState
        icon={MailCheck}
        title={t("applicationSentTitle")}
        description={t("applicationSentBody", { email: form.applicationSentTo })}
        action={{ label: t("goBackHome"), onPress: () => goToTab() }}
        className="px-0 py-4"
      />
    );
  }

  const next = async () => {
    if (Object.keys(errors).length > 0) setShowErrors(true);
    else if (isLastStep) await form.handleRegister();
    else goTo(stepIndex + 1);
  };

  const field: RegisterStepProps["field"] = (name) => {
    const { [name]: value } = form;
    const { [name]: error } = errors;
    const isShown = showErrors || (LIVE_FIELDS.includes(name) && value.length > 0);
    return {
      ...textFieldProps(name, {
        t,
        values: form,
        onChange: (key, text) => form.handleFieldChange({ name: key, value: text }),
      }),
      errorMessage: error && isShown ? t(error, { min: APPLICATION_MESSAGE_MIN }) : undefined,
    };
  };

  return (
    <View className="flex flex-col gap-6">
      <StepIndicator
        current={stepIndex}
        total={REGISTER_STEPS.length}
        title={t(`${step}Title`)}
        subtitle={t(`${step}Subtitle`)}
      />
      <StepTransition step={stepIndex}>{createElement(STEP_FORM[step], { form, field })}</StepTransition>
      <ButtonRow>
        {stepIndex > 0 ? (
          <MainButton text={tCommon("common.back")} onPress={back} variant="outline" size="lg" fullWidth />
        ) : null}
        <MainButton
          text={isLastStep ? t("register") : tCommon("common.continue")}
          onPress={next}
          rightIcon={ArrowRight}
          loading={form.loading}
          size="lg"
          fullWidth
        />
      </ButtonRow>
    </View>
  );
}
