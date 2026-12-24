import { PAGE_SIZES } from "@/constants/settings";
import type { ProductCondition } from "@/types/enums";
import { useMemo, useState } from "react";

const NEWEST_FIRST = { field: "createdAt", order: "desc" };

export interface ListFilters {
  search: string;
  minPrice: string;
  maxPrice: string;
  condition: ProductCondition | "";
  isExchangeable: boolean;
  hasOffer: boolean;
}

export const EMPTY_FILTERS: ListFilters = {
  search: "",
  minPrice: "",
  maxPrice: "",
  condition: "",
  isExchangeable: false,
  hasOffer: false,
};

/** The part of `useListFilters` that a list's screen needs. */
export type ListControls = Omit<ReturnType<typeof useListFilters>, "variables">;

/** Only the filters in use: the API would take a null as a value to match. */
function toFilterInput({ search, minPrice, maxPrice, condition, isExchangeable, hasOffer }: ListFilters) {
  const input = Object.entries({
    name: search.trim(),
    minPrice: Number(minPrice),
    maxPrice: Number(maxPrice),
    condition,
    isExchangeable,
    hasOffer,
  }).filter(([, value]) => Boolean(value));
  return input.length > 0 ? Object.fromEntries(input) : undefined;
}

/** Page and filters of a list the server pages. Any change but the page starts over on page 1. */
export default function useListFilters() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const filter = useMemo(() => toFilterInput(filters), [filters]);

  const fromPageOne =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return {
    page,
    pageSize,
    filters,
    hasActiveFilters: filter !== undefined,
    /** What list queries take. */
    variables: { page, pageSize, filter, sort: NEWEST_FIRST },
    setPage,
    setPageSize: fromPageOne(setPageSize),
    setFilters: fromPageOne(setFilters),
  };
}
