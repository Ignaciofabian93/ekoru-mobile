import { PAGE_SIZES } from "@/constants/settings";
import type { ProductCondition } from "@/types/enums";
import { filtersInUse } from "@/utils/filters";
import { useMemo, useState } from "react";

/** The orders to list by, as the APIs take them. */
const SORTS = {
  NEWEST: { field: "createdAt", order: "desc" },
  NAME_ASC: { field: "name", order: "asc" },
  NAME_DESC: { field: "name", order: "desc" },
  PRICE_ASC: { field: "price", order: "asc" },
  PRICE_DESC: { field: "price", order: "desc" },
};

export type ListSort = keyof typeof SORTS;

export const LIST_SORTS = Object.keys(SORTS) as ListSort[];

export interface ListFilters {
  sortBy: ListSort;
  search: string;
  minPrice: string;
  maxPrice: string;
  condition: ProductCondition | "";
  isExchangeable: boolean;
  hasOffer: boolean;
}

const EMPTY_FILTERS: ListFilters = {
  sortBy: "NEWEST",
  search: "",
  minPrice: "",
  maxPrice: "",
  condition: "",
  isExchangeable: false,
  hasOffer: false,
};

/** What the filter button of a list needs from it. */
export interface FilterControls<F> {
  filters: F;
  /** Whether they leave something out. */
  hasActiveFilters: boolean;
  setFilters: (filters: F) => void;
  resetFilters: () => void;
}

/** Page and filters of a list the server pages. Any change but the page starts over on page 1. */
export function usePagedFilters<F>(empty: F) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0]);
  const [filters, setFilters] = useState(empty);

  const fromPageOne =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };
  const changeFilters = fromPageOne<F>(setFilters);

  return {
    page,
    pageSize,
    filters,
    setPage,
    setPageSize: fromPageOne(setPageSize),
    setFilters: changeFilters,
    resetFilters: () => changeFilters(empty),
  };
}

/** The page, filters and order of a list of one catalog. */
export default function useListFilters() {
  const list = usePagedFilters(EMPTY_FILTERS);
  const { page, pageSize, filters } = list;
  const filter = useMemo(() => {
    const { search, minPrice, maxPrice, condition, isExchangeable, hasOffer } = filters;
    return filtersInUse({
      name: search.trim(),
      minPrice: Number(minPrice),
      maxPrice: Number(maxPrice),
      condition,
      isExchangeable,
      hasOffer,
    });
  }, [filters]);

  return {
    ...list,
    hasActiveFilters: filter !== undefined,
    /** What list queries take. */
    variables: { page, pageSize, filter, sort: SORTS[filters.sortBy] },
  };
}
