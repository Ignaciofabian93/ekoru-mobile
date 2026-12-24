import LocationFields from "@/components/Patterns/LocationFields/LocationFields";
import Input from "@/components/Primitives/Input/Input";
import { pickLocation } from "@/utils/locationLevels";
import { MapPin, Phone, User } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { AddressDraft } from "../hooks/useCheckout";
import { NAMESPACE } from "../i18n";

interface ShippingAddressFormProps {
  value: AddressDraft;
  onChange: (patch: AddressDraft) => void;
}

export default function ShippingAddressForm({ value, onChange }: ShippingAddressFormProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <>
      <Input
        label={t("checkout.shipping.form.recipientName")}
        value={value.recipientName ?? ""}
        onChangeText={(recipientName) => onChange({ recipientName })}
        leftIcon={User}
      />
      <LocationFields value={value} onChange={(level, id) => onChange(pickLocation(level, id))} />
      <Input
        label={t("checkout.shipping.form.address")}
        placeholder={t("checkout.shipping.form.addressPlaceholder")}
        value={value.street ?? ""}
        onChangeText={(street) => onChange({ street })}
        maxLength={120}
        leftIcon={MapPin}
      />
      <Input
        label={t("checkout.shipping.form.addressReference")}
        placeholder={t("checkout.shipping.form.addressReferencePlaceholder")}
        value={value.reference ?? ""}
        onChangeText={(reference) => onChange({ reference })}
        maxLength={120}
      />
      <Input
        label={t("checkout.shipping.form.phone")}
        placeholder={t("checkout.shipping.form.phonePlaceholder")}
        value={value.phone ?? ""}
        onChangeText={(phone) => onChange({ phone })}
        leftIcon={Phone}
        keyboardType="phone-pad"
      />
    </>
  );
}
