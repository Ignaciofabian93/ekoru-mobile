import Select from "@/components/Primitives/Select/Select";
import useLocationOptions from "@/hooks/useLocationOptions";
import type { Seller } from "@/types/user";
import type { LocationIds, LocationLevel } from "@/utils/locationLevels";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "./i18n";

interface LocationFieldsProps {
  value: LocationIds;
  /** Merge `pickLocation(level, id)` into the value, which clears the levels below. */
  onChange: (level: LocationLevel, id: number) => void;
  /** Names what is already picked while the lists load. */
  saved?: Pick<Seller, "country" | "region" | "city" | "county"> | null;
}

/** Country, region, city and county: each one opens once the one above is picked. */
export default function LocationFields({ value, onChange, saved }: LocationFieldsProps) {
  const { t } = useTranslation(NAMESPACE);
  const options = useLocationOptions(value);

  const fields = [
    { level: "countryId", name: "country", savedLabel: saved?.country?.country, isOpen: true },
    {
      level: "regionId",
      name: "region",
      savedLabel: saved?.region?.region,
      isOpen: Boolean(value.countryId),
    },
    { level: "cityId", name: "city", savedLabel: saved?.city?.city, isOpen: Boolean(value.regionId) },
    { level: "countyId", name: "county", savedLabel: saved?.county?.county, isOpen: Boolean(value.cityId) },
  ] as const;

  return fields.map(({ level, name, savedLabel, isOpen }) => {
    const id = value[level] ?? undefined;
    const isPending = options[level].length === 0 && id !== undefined && savedLabel !== undefined;
    return (
      <Select
        key={level}
        label={t(name)}
        placeholder={t(`${name}Placeholder`)}
        options={isPending ? [{ value: id, label: savedLabel }] : options[level]}
        value={id}
        onChange={(next) => onChange(level, Number(next))}
        disabled={!isOpen}
      />
    );
  });
}
