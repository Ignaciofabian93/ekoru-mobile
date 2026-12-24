import { MainLayout, PageBody } from "@/components/Layout";
import StepIndicator from "@/components/Patterns/StepIndicator/StepIndicator";
import StepTransition from "@/components/Patterns/StepIndicator/StepTransition";
import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import MainButton from "@/components/Primitives/Button/MainButton";
import { PackagePlus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useCreateListing from "../hooks/useCreateListing";
import useListingTypeForm from "../hooks/useListingTypeForm";
import { NAMESPACE } from "../i18n";
import UploadingOverlay from "../ui/UploadingOverlay";

export default function CreateListingScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();
  const form = useListingTypeForm();
  const { step, stepIndex, isLastStep, isPublishing, next, back, values, errors, set } =
    useCreateListing(form);
  const { key, component: Step } = step;

  const footer = (
    <ButtonRow>
      {stepIndex > 0 ? (
        <MainButton text={tCommon("common.back")} onPress={back} variant="outline" size="lg" fullWidth />
      ) : null}
      <MainButton
        text={isLastStep ? t("actions.publish") : tCommon("common.continue")}
        onPress={next}
        size="lg"
        fullWidth
        loading={isPublishing}
        leftIcon={isLastStep ? PackagePlus : undefined}
      />
    </ButtonRow>
  );

  return (
    <View className="flex-1">
      <MainLayout footer={footer}>
        <PageBody>
          <StepIndicator current={stepIndex} total={form.steps.length} title={t(`steps.${key}`)} />
          <StepTransition step={stepIndex}>
            <Step values={values} errors={errors} set={set} />
          </StepTransition>
        </PageBody>
      </MainLayout>

      {isPublishing ? <UploadingOverlay label={t("feedback.uploading")} /> : null}
    </View>
  );
}
