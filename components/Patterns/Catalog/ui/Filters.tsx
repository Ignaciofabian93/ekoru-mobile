import BottomSheet from "@/components/Overlays/BottomSheet/BottomSheet";
import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import IconButton from "@/components/Primitives/Button/IconButton";
import MainButton from "@/components/Primitives/Button/MainButton";
import Chip from "@/components/Primitives/Chip/Chip";
import Field from "@/components/Primitives/Field/Field";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import { PRODUCT_CONDITIONS } from "@/constants/product";
import useConditionLabel from "@/hooks/useConditionLabel";
import { EMPTY_FILTERS, type ListFilters } from "@/hooks/useListFilters";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

export type FilterField = "condition" | "exchange" | "offer";

interface FiltersProps {
  /** Those it has besides search and price. */
  fields: readonly FilterField[];
  filters: ListFilters;
  isActive: boolean;
  onApply: (filters: ListFilters) => void;
}

interface FormProps extends Pick<FiltersProps, "fields"> {
  draft: ListFilters;
  onChange: (changes: Partial<ListFilters>) => void;
  onSubmit: () => void;
}

const onlyDigits = (value: string) => value.replace(/\D/g, "");

function Form({ fields, draft, onChange, onSubmit }: FormProps) {
  const { t } = useTranslation(NAMESPACE);
  const conditionLabel = useConditionLabel();

  return (
    <View className="flex flex-col gap-5">
      <Input
        label={t("filters.search")}
        placeholder={t("filters.searchPlaceholder")}
        leftIcon={Search}
        value={draft.search}
        onChangeText={(search) => onChange({ search })}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
      />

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

      {fields.includes("condition") ? (
        <Field label={t("filters.condition")}>
          <View className="flex flex-row flex-wrap gap-2">
            {PRODUCT_CONDITIONS.map((condition) => {
              const selected = draft.condition === condition;
              return (
                <Chip
                  key={condition}
                  label={conditionLabel(condition)}
                  selected={selected}
                  role="checkbox"
                  onPress={() => onChange({ condition: selected ? "" : condition })}
                />
              );
            })}
          </View>
        </Field>
      ) : null}

      {fields.includes("exchange") ? (
        <ListGroup>
          <SwitchRow
            title={t("filters.exchange")}
            description={t("filters.exchangeHint")}
            value={draft.isExchangeable}
            onChange={(isExchangeable) => onChange({ isExchangeable })}
          />
        </ListGroup>
      ) : null}

      {fields.includes("offer") ? (
        <ListGroup>
          <SwitchRow
            title={t("filters.offer")}
            description={t("filters.offerHint")}
            value={draft.hasOffer}
            onChange={(hasOffer) => onChange({ hasOffer })}
          />
        </ListGroup>
      ) : null}
    </View>
  );
}

/** The filter button of a list and its sheet, which only takes effect when applied. */
export default function Filters({ fields, filters, isActive, onApply }: FiltersProps) {
  const { t } = useTranslation(NAMESPACE);
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(filters);

  const open = () => {
    setDraft(filters);
    setIsOpen(true);
  };

  const apply = (next: ListFilters) => {
    onApply(next);
    setIsOpen(false);
  };

  return (
    <>
      <IconButton
        icon={SlidersHorizontal}
        label={t("filters.title")}
        onPress={open}
        variant={isActive ? "primary" : "outline"}
        selected={isActive}
      />
      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={t("filters.title")}
        footer={
          <ButtonRow>
            <MainButton
              text={t("filters.reset")}
              variant="outline"
              fullWidth
              onPress={() => apply(EMPTY_FILTERS)}
            />
            <MainButton text={t("filters.apply")} fullWidth onPress={() => apply(draft)} />
          </ButtonRow>
        }
      >
        <Form
          fields={fields}
          draft={draft}
          onChange={(changes) => setDraft((current) => ({ ...current, ...changes }))}
          onSubmit={() => apply(draft)}
        />
      </BottomSheet>
    </>
  );
}
