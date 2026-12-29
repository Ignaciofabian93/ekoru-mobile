import { FilterSheet, OfferSwitch, PriceRange, SortField } from "@/components/Patterns/Catalog";
import Chip from "@/components/Primitives/Chip/Chip";
import Field from "@/components/Primitives/Field/Field";
import type { FilterControls } from "@/hooks/useListFilters";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";
import type { SearchFilters, SearchSort } from "../types";

const SORTS: readonly SearchSort[] = [
  "RELEVANCE",
  "NAME_ASC",
  "NAME_DESC",
  "PRICE_ASC",
  "PRICE_DESC",
  "RATING",
];

interface ResultFiltersProps {
  list: FilterControls<SearchFilters>;
  /** Those there are to pick. */
  categories: string[];
}

/** The order of the results and what to leave out of them. */
export default function ResultFilters({ list, categories }: ResultFiltersProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <FilterSheet list={list}>
      {({ draft, onChange }) => {
        const toggle = (category: string) =>
          onChange({
            categories: draft.categories.includes(category)
              ? draft.categories.filter((picked) => picked !== category)
              : [...draft.categories, category],
          });

        return (
          <>
            <SortField options={SORTS} draft={draft} onChange={onChange} />
            <PriceRange draft={draft} onChange={onChange} />
            <OfferSwitch draft={draft} onChange={onChange} />
            {categories.length > 0 ? (
              <Field label={t("categories")}>
                <View className="flex flex-row flex-wrap gap-2">
                  {categories.map((category) => (
                    <Chip
                      key={category}
                      label={category}
                      selected={draft.categories.includes(category)}
                      role="checkbox"
                      onPress={() => toggle(category)}
                    />
                  ))}
                </View>
              </Field>
            ) : null}
          </>
        );
      }}
    </FilterSheet>
  );
}
