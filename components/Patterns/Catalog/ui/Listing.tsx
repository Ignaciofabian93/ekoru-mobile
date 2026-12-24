import { CardSkeleton } from "@/components/Cards/ProductCards";
import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { CardGrid, ScreenSection, SectionHeader } from "@/components/Layout";
import { EMPTY_FILTERS, type ListControls } from "@/hooks/useListFilters";
import type { PageInfo } from "@/types/general";
import { Leaf } from "lucide-react-native";
import { Children, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import Filters, { type FilterField } from "./Filters";
import Pagination from "./Pagination";

export interface ListingProps {
  title: string;
  /** A list the server pages, as `useCategoryListing` returns it. */
  list: ListControls & {
    pageInfo?: PageInfo;
    loading: boolean;
    error?: unknown;
    refetch: () => unknown;
  };
  /** Filters it has besides search and price; without it, it has none. */
  filterFields?: readonly FilterField[];
  /** What it says with nothing to list. */
  empty: string;
  /** Its cards. */
  children: ReactNode;
}

/** A page of cards, with its filters and the way to the other pages. */
export default function Listing({ title, list, filterFields, empty, children }: ListingProps) {
  const { t } = useTranslation(NAMESPACE);
  const { pageInfo, loading, filters, hasActiveFilters, setFilters } = list;
  const isEmpty = !loading && Children.count(children) === 0;
  const clearFilters = { label: t("filters.reset"), onPress: () => setFilters(EMPTY_FILTERS) };

  return (
    <ScreenSection>
      <SectionHeader
        title={title}
        subtitle={pageInfo ? t("results", { count: pageInfo.totalCount }) : undefined}
        trailing={
          filterFields ? (
            <Filters
              fields={filterFields}
              filters={filters}
              isActive={hasActiveFilters}
              onApply={setFilters}
            />
          ) : undefined
        }
      />

      {isEmpty ? (
        <ListPlaceholder
          error={list.error}
          onRetry={list.refetch}
          empty={{
            icon: Leaf,
            title: hasActiveFilters ? t("filters.noMatches") : empty,
            action: hasActiveFilters ? clearFilters : undefined,
          }}
        />
      ) : (
        <CardGrid loading={loading} skeleton={CardSkeleton}>
          {children}
        </CardGrid>
      )}

      <Pagination list={list} />
    </ScreenSection>
  );
}
