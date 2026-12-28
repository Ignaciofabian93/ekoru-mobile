import { SEARCH } from "@/graphql/search/queries";
import useApiLanguage from "@/hooks/useApiLanguage";
import { usePagedFilters } from "@/hooks/useListFilters";
import useMarket from "@/hooks/useMarket";
import useStableQuery from "@/hooks/useStableQuery";
import { filtersInUse } from "@/utils/filters";
import { useState } from "react";
import type { SearchFacets, SearchFilters, SearchResponse, SearchType } from "../types";

const EMPTY_FILTERS: SearchFilters = {
  sortBy: "RELEVANCE",
  minPrice: "",
  maxPrice: "",
  hasOffer: false,
  categories: [],
};

/** The listings that are still there, each with its place in the whole search, from 1. */
function toHits({ items, pageInfo }: SearchResponse) {
  const first = (pageInfo.currentPage - 1) * pageInfo.pageSize + 1;
  return items
    .map((hit, index) => ({ ...hit, position: first + index }))
    .filter(({ product, storeProduct, service }) => product ?? storeProduct ?? service);
}

/** A page of what matches a term in every catalog, with its filters. */
export default function useSearch(term: string) {
  const language = useApiLanguage();
  const country = useMarket();
  const { page, ...list } = usePagedFilters(EMPTY_FILTERS);
  const [type, setType] = useState<SearchType>("ALL");
  const [facetsByType, setFacetsByType] = useState<Partial<Record<SearchType, SearchFacets>>>({});

  const { pageSize, filters } = list;
  const { sortBy, minPrice, maxPrice, hasOffer, categories } = filters;
  const activeFilters = filtersInUse({
    minPrice: Number(minPrice),
    maxPrice: Number(maxPrice),
    hasOffer,
    categories,
  });

  const { data, isPrevious, loading, error, refetch } = useStableQuery<{ search: SearchResponse }>(SEARCH, {
    variables: { input: { query: term, type, sortBy, page, pageSize, ...activeFilters }, language, country },
    // Each catalog answers for its own listings: if one fails, the others still show.
    errorPolicy: "all",
  });
  const results = data?.search;

  // Filtered results only count what is left: the filters offer what there was without any.
  const facets = isPrevious || activeFilters ? undefined : results?.facets;
  if (facets && facets !== facetsByType[type]) setFacetsByType({ ...facetsByType, [type]: facets });
  const types = facetsByType.ALL?.types.map(({ name }) => name) ?? [];
  const offered = (facetsByType[type] ?? facetsByType.ALL)?.categories.map(({ name }) => name) ?? [];

  const hits = results ? toHits(results) : [];

  return {
    ...list,
    type,
    setType: (next: SearchType) => {
      setType(next);
      list.setPage(1);
    },
    hasActiveFilters: activeFilters !== undefined,
    /** Whether it found both products and services. */
    isMixed: types.includes("SERVICE") && types.some((name) => name !== "SERVICE"),
    /** Those to filter by; the picked ones stay, whatever the type. */
    categories: [...new Set([...offered, ...categories])],
    /** Ties a tap on a result to this search, for the analytics. */
    searchId: results?.searchId ?? null,
    hits,
    pageInfo: results && {
      ...results.pageInfo,
      // The search may still count listings that are gone: with a single page, anyone would notice.
      totalCount: results.pageInfo.totalPages > 1 ? results.pageInfo.totalItems : hits.length,
    },
    loading,
    error,
    refetch,
  };
}
