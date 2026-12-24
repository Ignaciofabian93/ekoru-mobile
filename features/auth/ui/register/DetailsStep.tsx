import ChipGroup from "@/components/Primitives/Chip/ChipGroup";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import TextArea from "@/components/Primitives/TextArea/TextArea";
import type { BusinessType } from "@/types/enums";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { APPLICATION_MESSAGE_MAX, APPLICATION_MESSAGE_MIN } from "../../hooks/useRegister";
import { NAMESPACE } from "../../i18n";
import type { RegisterStepProps } from "./types";

const BUSINESS_TYPES: { value: BusinessType; name: string }[] = [
  { value: "RETAIL", name: "retail" },
  { value: "SERVICES", name: "services" },
  { value: "MIXED", name: "mixed" },
];

export default function DetailsStep(props: RegisterStepProps) {
  const { form, field } = props;

  return (
    <>
      {form.isBusiness ? (
        <BusinessFields {...props} />
      ) : (
        <>
          <Input {...field("firstName")} />
          <Input {...field("lastName")} />
        </>
      )}
      <Input {...field("email")} type="email" />
    </>
  );
}

function BusinessFields({ form, field }: RegisterStepProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <>
      <Input {...field("businessName")} />
      <Input {...field("displayName")} />
      <ChipGroup
        label={t("businessType")}
        options={BUSINESS_TYPES.map(({ value, name }) => ({ value, label: t(name) }))}
        value={form.businessType}
        onChange={(value) => form.handleFieldChange({ name: "businessType", value })}
      />
      <View className="flex flex-col gap-1.5">
        <TextArea {...field("applicationMessage")} maxLength={APPLICATION_MESSAGE_MAX} />
        <Text size="xs" color="secondary" className="leading-4">
          {t("applicationMessageHint")}
        </Text>
        <Text size="xs" color="tertiary" align="right">
          {t("applicationMessageCount", {
            count: form.applicationMessage.trim().length,
            min: APPLICATION_MESSAGE_MIN,
          })}
        </Text>
      </View>
    </>
  );
}
