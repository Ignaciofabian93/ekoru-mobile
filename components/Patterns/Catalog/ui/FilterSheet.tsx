import BottomSheet from "@/components/Overlays/BottomSheet/BottomSheet";
import ButtonRow from "@/components/Primitives/Button/ButtonRow";
import IconButton from "@/components/Primitives/Button/IconButton";
import MainButton from "@/components/Primitives/Button/MainButton";
import type { FilterControls } from "@/hooks/useListFilters";
import { SlidersHorizontal } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

/** What the fields of the sheet work on: a copy of the filters, until it is applied. */
export interface FilterForm<F> {
  draft: F;
  onChange: (changes: Partial<F>) => void;
  onSubmit: () => void;
}

interface FilterSheetProps<F> {
  list: FilterControls<F>;
  /** Its fields. */
  children: (form: FilterForm<F>) => ReactNode;
}

/** The filter button of a list and its sheet, which only takes effect when applied. */
export default function FilterSheet<F>({ list, children }: FilterSheetProps<F>) {
  const { t } = useTranslation(NAMESPACE);
  const { filters, hasActiveFilters, setFilters, resetFilters } = list;
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const close = () => setIsOpen(false);

  const open = () => {
    setDraft(filters);
    setIsOpen(true);
  };

  const apply = () => {
    setFilters(draft);
    close();
  };

  const reset = () => {
    resetFilters();
    close();
  };

  return (
    <>
      <IconButton
        icon={SlidersHorizontal}
        label={t("filters.title")}
        onPress={open}
        variant={hasActiveFilters ? "primary" : "outline"}
        selected={hasActiveFilters}
      />
      <BottomSheet
        isOpen={isOpen}
        onClose={close}
        title={t("filters.title")}
        footer={
          <ButtonRow>
            <MainButton text={t("filters.reset")} variant="outline" fullWidth onPress={reset} />
            <MainButton text={t("filters.apply")} fullWidth onPress={apply} />
          </ButtonRow>
        }
      >
        <View className="flex flex-col gap-5">
          {children({
            draft,
            onChange: (changes) => setDraft((current) => ({ ...current, ...changes })),
            onSubmit: apply,
          })}
        </View>
      </BottomSheet>
    </>
  );
}
