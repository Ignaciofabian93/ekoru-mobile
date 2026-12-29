import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import ChipGroup from "@/components/Primitives/Chip/ChipGroup";
import Field from "@/components/Primitives/Field/Field";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { FilterForm } from "./FilterSheet";

type FieldProps<F> = Pick<FilterForm<F>, "draft" | "onChange">;

interface SortFieldProps<T extends string> extends FieldProps<{ sortBy: T }> {
  /** The orders there are, each with its text in `sort`. */
  options: readonly T[];
}

export function SortField<T extends string>({ options, draft, onChange }: SortFieldProps<T>) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <ChipGroup
      label={t("sort.label")}
      options={options.map((value) => ({ value, label: t(`sort.${value}`) }))}
      value={draft.sortBy}
      onChange={(sortBy) => onChange({ sortBy })}
    />
  );
}

const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** From one price to another; either can stay empty. */
export function PriceRange({ draft, onChange }: FieldProps<{ minPrice: string; maxPrice: string }>) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <Field label={t("filters.price")}>
      <View className="flex flex-row items-center gap-3">
        <View className="flex-1">
          <Input
            type="number"
            placeholder={t("filters.min")}
            accessibilityLabel={`${t("filters.price")}: ${t("filters.min")}`}
            value={draft.minPrice}
            onChangeText={(price) => onChange({ minPrice: onlyDigits(price) })}
          />
        </View>
        <Text color="tertiary">–</Text>
        <View className="flex-1">
          <Input
            type="number"
            placeholder={t("filters.max")}
            accessibilityLabel={`${t("filters.price")}: ${t("filters.max")}`}
            value={draft.maxPrice}
            onChangeText={(price) => onChange({ maxPrice: onlyDigits(price) })}
          />
        </View>
      </View>
    </Field>
  );
}

export function OfferSwitch({ draft, onChange }: FieldProps<{ hasOffer: boolean }>) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <ListGroup>
      <SwitchRow
        title={t("filters.offer")}
        description={t("filters.offerHint")}
        value={draft.hasOffer}
        onChange={(hasOffer) => onChange({ hasOffer })}
      />
    </ListGroup>
  );
}
