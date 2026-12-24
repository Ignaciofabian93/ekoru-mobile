import LocationFields from "@/components/Patterns/LocationFields/LocationFields";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import Input from "@/components/Primitives/Input/Input";
import { useSeller } from "@/store/useAuthStore";
import type { LocationIds, LocationLevel } from "@/utils/locationLevels";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "./i18n";

export interface LocationFormValues extends LocationIds {
  address: string;
}

interface LocationFormProps {
  values: LocationFormValues;
  onLocationChange: (level: LocationLevel, id: number) => void;
  onAddressChange: (address: string) => void;
}

export default function LocationForm({ values, onLocationChange, onAddressChange }: LocationFormProps) {
  const { t } = useTranslation(NAMESPACE);
  const seller = useSeller();

  return (
    <SectionCard title={t("location")}>
      <LocationFields value={values} onChange={onLocationChange} saved={seller} />
      <Input
        label={t("address")}
        placeholder={t("addressPlaceholder")}
        value={values.address}
        onChangeText={onAddressChange}
      />
    </SectionCard>
  );
}
