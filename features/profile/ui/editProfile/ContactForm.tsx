import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Field from "@/components/Primitives/Field/Field";
import Input from "@/components/Primitives/Input/Input";
import Select from "@/components/Primitives/Select/Select";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { isoToFlag, PHONE_PREFIXES } from "@/constants/phonePrefixes";
import { useSeller } from "@/store/useAuthStore";
import type { ContactMethod } from "@/types/enums";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "./i18n";

export interface ContactFormValues {
  phone: string;
  phonePrefix: string;
  website: string;
  preferredContactMethod: ContactMethod | "";
  instagram: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
}

interface ContactFormProps {
  values: ContactFormValues;
  onChange: (key: keyof ContactFormValues, value: string) => void;
}

const CONTACT_METHODS: ContactMethod[] = [
  "EMAIL",
  "WHATSAPP",
  "PHONE",
  "INSTAGRAM",
  "FACEBOOK",
  "WEBSITE",
  "TIKTOK",
];

const PREFIX_OPTIONS = PHONE_PREFIXES.map(({ iso, dialCode }) => ({
  label: `${isoToFlag(iso)} (${dialCode})`,
  value: dialCode,
}));

const SOCIAL_NETWORKS = [
  { name: "instagram", label: "Instagram", placeholder: "@username" },
  { name: "facebook", label: "Facebook", placeholder: "@page" },
  { name: "tiktok", label: "TikTok", placeholder: "@username" },
  { name: "linkedin", label: "LinkedIn", placeholder: "profile-name" },
] as const;

export default function ContactForm({ values, onChange }: ContactFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const areSocialsShown = useSeller()?.preferences?.showMySocials ?? false;

  return (
    <SectionCard title={t("contact")}>
      <Field label={t("phone")}>
        <View className="flex flex-row items-start gap-2">
          <View className="w-30">
            <Select
              options={PREFIX_OPTIONS}
              value={values.phonePrefix}
              onChange={(value) => onChange("phonePrefix", String(value))}
              placeholder="+?"
              searchEnabled
            />
          </View>
          <View className="flex-1">
            <Input
              value={values.phone}
              onChangeText={(value) => onChange("phone", value)}
              placeholder={t("phonePlaceholder")}
              accessibilityLabel={t("phone")}
              type="number"
            />
          </View>
        </View>
      </Field>
      <Input
        label={t("website")}
        placeholder={t("websitePlaceholder")}
        value={values.website}
        onChangeText={(value) => onChange("website", value)}
        autoCapitalize="none"
        keyboardType="url"
      />
      <Select
        label={t("preferredContactMethod")}
        placeholder={t("preferredContactMethodPlaceholder")}
        options={CONTACT_METHODS.map((value) => ({ value, label: t(`contactMethod_${value}`) }))}
        value={values.preferredContactMethod || undefined}
        onChange={(value) => onChange("preferredContactMethod", String(value))}
        searchEnabled={false}
      />

      <View className="mt-1 flex flex-col">
        <Title level="h3" size="h6" weight="semibold">
          {t("socialMedia")}
        </Title>
        {areSocialsShown ? null : (
          <Text size="sm" color="secondary">
            {t("socialMediaHidden")}
          </Text>
        )}
      </View>
      <View className="flex flex-row flex-wrap justify-between gap-y-4">
        {SOCIAL_NETWORKS.map(({ name, label, placeholder }) => (
          <View key={name} className="w-[48%]">
            <Input
              label={label}
              placeholder={placeholder}
              value={values[name]}
              onChangeText={(value) => onChange(name, value)}
              autoCapitalize="none"
            />
          </View>
        ))}
      </View>
    </SectionCard>
  );
}
