import OptionCard from "@/components/Patterns/OptionCard/OptionCard";
import type { SellerType } from "@/types/enums";
import { Building2, Rocket, User, type LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import type { RegisterStepProps } from "./types";

const ACCOUNT_TYPES: { value: SellerType; icon: LucideIcon; name: string }[] = [
  { value: "PERSON", icon: User, name: "person" },
  { value: "STARTUP", icon: Rocket, name: "startup" },
  { value: "COMPANY", icon: Building2, name: "company" },
];

export default function AccountTypeStep({ form }: RegisterStepProps) {
  const { t } = useTranslation(NAMESPACE);

  return ACCOUNT_TYPES.map(({ value, icon, name }) => (
    <OptionCard
      key={value}
      icon={icon}
      title={t(name)}
      description={t(`${name}Desc`)}
      selected={form.sellerType === value}
      onPress={() => form.handleFieldChange({ name: "sellerType", value })}
    />
  ));
}
