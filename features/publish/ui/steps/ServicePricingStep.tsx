import ChipGroup from "@/components/Primitives/Chip/ChipGroup";
import Input from "@/components/Primitives/Input/Input";
import { DollarSign } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { SERVICE_PRICINGS } from "../../constants/form";
import { NAMESPACE } from "../../i18n";
import type { ServiceValues, StepProps } from "../../types";
import NumberField from "../fields/NumberField";

export default function ServicePricingStep({ values, errors, set }: StepProps<ServiceValues>) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tCommon } = useTranslation();

  return (
    <>
      <ChipGroup
        label={`${t("form.pricingType")} *`}
        options={SERVICE_PRICINGS.map((value) => ({ value, label: tCommon(`listing.pricing.${value}`) }))}
        value={values.pricingType}
        onChange={(pricingType) => set("pricingType", pricingType)}
        errorMessage={errors.pricingType}
      />
      {values.pricingType === "QUOTATION" ? null : (
        <NumberField
          label={`${t("form.price")} (CLP) *`}
          placeholder={t("form.pricePlaceholder")}
          value={values.price}
          onChange={(price) => set("price", price)}
          leftIcon={DollarSign}
          errorMessage={errors.price}
        />
      )}
      <Input
        label={t("form.priceRange")}
        placeholder={t("form.priceRangePlaceholder")}
        value={values.priceRange}
        onChangeText={(priceRange) => set("priceRange", priceRange)}
        maxLength={60}
      />
      <NumberField
        label={t("form.duration")}
        placeholder={t("form.durationPlaceholder")}
        value={values.duration}
        onChange={(duration) => set("duration", duration)}
      />
    </>
  );
}
