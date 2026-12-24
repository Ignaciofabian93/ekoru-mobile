import Input from "@/components/Primitives/Input/Input";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import type { StepProps, StoreProductValues } from "../../types";
import BasicFields from "../fields/BasicFields";

export default function StoreDetailsStep(step: StepProps<StoreProductValues>) {
  const { t } = useTranslation(NAMESPACE);
  const { values, set } = step;

  return (
    <>
      <BasicFields {...step} type="STORE_PRODUCT" />
      <Input
        label={t("form.brand")}
        value={values.brand}
        onChangeText={(brand) => set("brand", brand)}
        maxLength={60}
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
