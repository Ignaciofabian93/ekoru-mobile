import { PAGE_SIZES } from "@/constants/settings";
import { SEARCH } from "@/graphql/search/queries";
import useApiLanguage from "@/hooks/useApiLanguage";
import useMarket from "@/hooks/useMarket";
import useStableQuery from "@/hooks/useStableQuery";
import { useEffect, useState } from "react";
import type { SearchResponse } from "../types";

/** Every search is logged for the analytics: this keeps "b", "bo", "bol"… out. */
const DEBOUNCE_MS = 350;

/** Searches all the catalogs once typing pauses. */
export default function useSearch(query: string) {
  const language = useApiLanguage();
  const country = useMarket();
  const typed = query.trim();
  const [term, setTerm] = useState(typed);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(typed);
      setPage(1);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [typed]);

  const { data, loading, error, refetch } = useStableQuery<{ search: SearchResponse }>(SEARCH, {
    variables: { input: { query: term, page, pageSize }, language, country },
    skip: term === "",
  });
  const results = data?.search;

  return {
    /** Ties a tap on a result to this search, for the analytics. */
    searchId: results?.searchId ?? null,
    items: results?.items ?? [],
    pageInfo: results && { ...results.pageInfo, totalCount: results.pageInfo.totalItems },
    loading: loading || typed !== term,
    error,
    refetch,
    pageSize,
    setPage,
    setPageSize: (next: number) => {
      setPageSize(next);
      setPage(1);
    },
  };
}
