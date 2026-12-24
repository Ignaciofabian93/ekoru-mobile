import Input from "@/components/Primitives/Input/Input";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import type { ListingType } from "@/types/general";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import type { ListingValues, StepProps } from "../../types";

interface BasicFieldsProps extends StepProps<ListingValues> {
  type: ListingType;
}

/** The title and the description, which every listing has. */
export default function BasicFields({ type, values, errors, set }: BasicFieldsProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <>
      <Input
        label={`${t("form.name")} *`}
        placeholder={t(`examples.${type}.name`)}
        value={values.name}
        onChangeText={(name) => set("name", name)}
        errorMessage={errors.name}
        maxLength={120}
      />
      <TextArea
        label={type === "SERVICE" ? t("form.description") : `${t("form.description")} *`}
        placeholder={t(`examples.${type}.description`)}
        value={values.description}
        onChangeText={(description) => set("description", description)}
        errorMessage={errors.description}
        maxLength={1000}
      />
    </>
  );
}
