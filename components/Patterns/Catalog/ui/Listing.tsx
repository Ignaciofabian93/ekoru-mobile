import { CardSkeleton } from "@/components/Cards/ProductCards";
import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { CardGrid, ScreenSection, SectionHeader } from "@/components/Layout";
import type { FilterControls } from "@/hooks/useListFilters";
import { Leaf } from "lucide-react-native";
import { Children, type ComponentType, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import Pagination, { type PagedList } from "./Pagination";

export interface ListingProps {
  title: string;
  /** A list the server pages, as `useCategoryListing` returns it. */
  list: PagedList &
    Pick<FilterControls<unknown>, "hasActiveFilters" | "resetFilters"> & {
      loading: boolean;
      error?: unknown;
      refetch: () => unknown;
    };
  /** Its filter button. */
  filters?: ReactNode;
  /** A line over its cards, e.g. the categories inside this one. */
  toolbar?: ReactNode;
  /** What it says with nothing to list. */
  empty: string;
  emptyHint?: string;
  /** What it says when it can't load. */
  errorTitle?: string;
  /** Stands in for its cards while they load, when they aren't those of a product. */
  skeleton?: ComponentType;
  /** Its cards. */
  children: ReactNode;
}

/** A page of cards, with its filters and the way to the other pages. */
export default function Listing({
  title,
  list,
  filters,
  toolbar,
  empty,
  emptyHint,
  errorTitle,
  skeleton = CardSkeleton,
  children,
}: ListingProps) {
  const { t } = useTranslation(NAMESPACE);
  const { pageInfo, loading, hasActiveFilters, resetFilters } = list;
  const isEmpty = !loading && Children.count(children) === 0;

  return (
    <ScreenSection>
      <SectionHeader
        title={title}
        subtitle={pageInfo ? t("results", { count: pageInfo.totalCount }) : undefined}
        trailing={filters}
      />

      {toolbar}

      {isEmpty ? (
        <ListPlaceholder
          error={list.error}
          errorTitle={errorTitle}
          onRetry={list.refetch}
          empty={
            hasActiveFilters
              ? {
                  icon: Leaf,
                  title: t("filters.noMatches"),
                  action: { label: t("filters.reset"), onPress: resetFilters },
                }
              : { icon: Leaf, title: empty, description: emptyHint }
          }
        />
      ) : (
        <CardGrid loading={loading} skeleton={skeleton}>
          {children}
        </CardGrid>
      )}

      <Pagination list={list} />
    </ScreenSection>
  );
}
