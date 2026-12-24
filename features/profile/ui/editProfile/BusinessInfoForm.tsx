import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import ChipGroup from "@/components/Primitives/Chip/ChipGroup";
import DatePicker from "@/components/Primitives/DatePicker/DatePicker";
import Input from "@/components/Primitives/Input/Input";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import { HAS_DELIVERY } from "@/constants/features";
import type { BusinessType } from "@/types/enums";
import { textFieldProps } from "@/utils/textFieldProps";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "./i18n";

export interface BusinessFormValues {
  businessName: string;
  description: string;
  businessType: BusinessType | "";
  legalBusinessName: string;
  taxId: string;
  businessStartDate: string;
  legalRepresentative: string;
  legalRepresentativeTaxId: string;
  shippingPolicy: string;
  returnPolicy: string;
  serviceArea: string;
  yearsOfExperience: string;
  travelRadius: string;
}

interface BusinessInfoFormProps {
  values: BusinessFormValues;
  onChange: <K extends keyof BusinessFormValues>(key: K, value: BusinessFormValues[K]) => void;
}

const BUSINESS_TYPES: BusinessType[] = ["RETAIL", "SERVICES", "MIXED"];

export default function BusinessInfoForm({ values, onChange }: BusinessInfoFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const { businessType } = values;
  const field = (name: Exclude<keyof BusinessFormValues, "businessType">) =>
    textFieldProps(name, { t, values, onChange });

  return (
    <>
      <SectionCard title={t("businessInformation")}>
        <Input {...field("businessName")} />
        <TextArea {...field("description")} />
        <ChipGroup
          label={t("businessType")}
          options={BUSINESS_TYPES.map((value) => ({ value, label: t(`businessType_${value}`) }))}
          value={businessType}
          onChange={(value) => onChange("businessType", value)}
        />
        <Input {...field("legalBusinessName")} />
        <Input {...field("taxId")} />
        <DatePicker
          label={t("businessStartDate")}
          placeholder={t("businessStartDatePlaceholder")}
          value={values.businessStartDate}
          onChange={(value) => onChange("businessStartDate", value)}
        />
        <Input {...field("legalRepresentative")} />
        <Input {...field("legalRepresentativeTaxId")} />
      </SectionCard>

      {businessType === "RETAIL" || businessType === "MIXED" ? (
        <SectionCard title={t("retailSection")}>
          {HAS_DELIVERY ? <TextArea {...field("shippingPolicy")} /> : null}
          <TextArea {...field("returnPolicy")} />
        </SectionCard>
      ) : null}

      {businessType === "SERVICES" || businessType === "MIXED" ? (
        <SectionCard title={t("servicesSection")}>
          <Input {...field("serviceArea")} />
          <Input {...field("yearsOfExperience")} type="number" />
          <Input {...field("travelRadius")} type="number" />
        </SectionCard>
      ) : null}
    </>
  );
}
