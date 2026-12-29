import { ListGroup, SwitchRow } from "@/components/Patterns/ListRow/ListRow";
import Chip from "@/components/Primitives/Chip/Chip";
import Field from "@/components/Primitives/Field/Field";
import Input from "@/components/Primitives/Input/Input";
import { PRODUCT_CONDITIONS } from "@/constants/product";
import useConditionLabel from "@/hooks/useConditionLabel";
import { LIST_SORTS, type FilterControls, type ListFilters } from "@/hooks/useListFilters";
import { Search } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import { OfferSwitch, PriceRange, SortField } from "./FilterFields";
import FilterSheet from "./FilterSheet";

interface FiltersProps {
  list: FilterControls<ListFilters>;
  /** Those it has, besides the order. */
  fields?: readonly ("search" | "price" | "condition" | "exchange" | "offer")[];
}

/** The order and filters of a list of one catalog. */
export default function Filters({ list, fields = [] }: FiltersProps) {
  const { t } = useTranslation(NAMESPACE);
  const conditionLabel = useConditionLabel();

  return (
    <FilterSheet list={list}>
      {({ draft, onChange, onSubmit }) => (
        <>
          <SortField options={LIST_SORTS} draft={draft} onChange={onChange} />

          {fields.includes("search") ? (
            <Input
              label={t("filters.search")}
              placeholder={t("filters.searchPlaceholder")}
              leftIcon={Search}
              value={draft.search}
              onChangeText={(search) => onChange({ search })}
              returnKeyType="search"
              onSubmitEditing={onSubmit}
            />
          ) : null}

          {fields.includes("price") ? <PriceRange draft={draft} onChange={onChange} /> : null}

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

          {fields.includes("offer") ? <OfferSwitch draft={draft} onChange={onChange} /> : null}
        </>
      )}
    </FilterSheet>
  );
}
