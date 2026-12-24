import Input from "@/components/Primitives/Input/Input";
import Select from "@/components/Primitives/Select/Select";
import { PRODUCT_CONDITIONS } from "@/constants/product";
import useConditionLabel from "@/hooks/useConditionLabel";
import type { ProductCondition } from "@/types/enums";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import type { ProductValues, StepProps } from "../../types";
import BasicFields from "../fields/BasicFields";

export default function ProductDetailsStep(step: StepProps<ProductValues>) {
  const { t } = useTranslation(NAMESPACE);
  const conditionLabel = useConditionLabel();
  const { values, errors, set } = step;

  return (
    <>
      <BasicFields {...step} type="PRODUCT" />
      <Input
        label={`${t("form.brand")} *`}
        placeholder={t("form.brandPlaceholder")}
        value={values.brand}
        onChangeText={(brand) => set("brand", brand)}
        errorMessage={errors.brand}
        maxLength={60}
      />
      <Select
        label={`${t("form.condition")} *`}
        placeholder={t("form.conditionPlaceholder")}
        options={PRODUCT_CONDITIONS.map((value) => ({ value, label: conditionLabel(value) }))}
        value={values.condition}
        onChange={(condition) => set("condition", condition as ProductCondition)}
        errorMessage={errors.condition}
        searchEnabled={false}
      />
      <Input
        label={t("form.conditionDescription")}
        placeholder={t("form.conditionDescriptionPlaceholder")}
        value={values.conditionDescription}
        onChangeText={(notes) => set("conditionDescription", notes)}
        maxLength={500}
      />
      <Input
        label={t("form.color")}
        placeholder={t("form.colorPlaceholder")}
        value={values.color}
        onChangeText={(color) => set("color", color)}
        maxLength={40}
      />
    </>
  );
}
