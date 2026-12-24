import LoadError from "@/components/Feedback/LoadError/LoadError";
import Loading from "@/components/Feedback/Loading/Loading";
import Select from "@/components/Primitives/Select/Select";
import { Text } from "@/components/Primitives/Text/Text";
import useCatalog, { type CatalogKind, type CatalogNode } from "@/hooks/useCatalog";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../../i18n";
import type { ListingValues, StepProps } from "../../types";

/** The fields that keep the category picked in a level. */
type IdField<V> = { [K in keyof V]: V[K] extends number | null ? K : never }[keyof V];

interface CategoryFieldsProps<V extends ListingValues> extends StepProps<V> {
  kind: CatalogKind;
  /** From the widest to the one the listing goes in. */
  levels: { field: IdField<V>; label: "department" | "category" | "productCategory" | "subcategory" }[];
}

/** Where a listing goes: each level offers what hangs from the one before. */
export default function CategoryFields<V extends ListingValues>({
  kind,
  levels,
  values,
  errors,
  set,
}: CategoryFieldsProps<V>) {
  const { t } = useTranslation(NAMESPACE);
  const { categories, loading, refetch } = useCatalog(kind);

  if (categories.length === 0) return loading ? <Loading /> : <LoadError onRetry={refetch} />;

  const pickedAt = (level: number) => values[levels[level].field] as number | null;
  const pick = (level: number, id: number | null) => {
    const { field } = levels[level];
    set(field, id as V[typeof field]);
    if (level + 1 < levels.length) pick(level + 1, null);
  };
  const optionsAt = (level: number): CatalogNode[] =>
    level === 0
      ? categories
      : (optionsAt(level - 1).find(({ id }) => id === pickedAt(level - 1))?.children ?? []);

  return (
    <>
      <Text color="secondary">{t("form.categoryHint")}</Text>
      {levels.map(({ field, label }, level) => {
        const options = optionsAt(level);
        const isLast = level === levels.length - 1;
        return (
          <Select
            key={label}
            label={isLast ? `${t(`form.${label}`)} *` : t(`form.${label}`)}
            placeholder={t(`form.${label}Placeholder`)}
            options={options.map(({ id, name }) => ({ value: id, label: name }))}
            value={pickedAt(level) ?? undefined}
            onChange={(id) => pick(level, Number(id))}
            errorMessage={errors[field]}
            disabled={options.length === 0}
          />
        );
      })}
    </>
  );
}
