import { useScreenToTop, VerticalScroll } from "@/components/Layout";
import { Listing } from "@/components/Patterns/Catalog";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import { trackSearchClick } from "@/features/tracking/track";
import { useTranslation } from "react-i18next";
import useSearch from "../hooks/useSearch";
import { NAMESPACE } from "../i18n";
import type { SearchType } from "../types";
import ResultCard from "./ResultCard";
import ResultFilters from "./ResultFilters";

const TYPES: readonly SearchType[] = ["ALL", "PRODUCTS", "SERVICES"];

/** What a search found, in the cards of each catalog. */
export default function Results({ term }: { term: string }) {
  const { t } = useTranslation(NAMESPACE);
  const scrollToTop = useScreenToTop();
  const { hits, searchId, categories, isMixed, type, setType, ...list } = useSearch(term);

  const setPage = (page: number) => {
    list.setPage(page);
    scrollToTop();
  };

  return (
    <VerticalScroll className="pt-6">
      <Listing
        title={t("heading", { query: term })}
        list={{ ...list, setPage }}
        filters={<ResultFilters list={list} categories={categories} />}
        toolbar={
          isMixed ? (
            <SegmentedTabs
              options={TYPES.map((value) => ({ value, label: t(`types.${value}`) }))}
              value={type}
              onChange={setType}
              className="mx-2"
            />
          ) : undefined
        }
        empty={t("noResults", { query: term })}
        emptyHint={t("emptyHint")}
        errorTitle={t("loadError")}
      >
        {hits.map(({ position, ...hit }) => (
          <ResultCard
            key={`${hit.type}-${hit.id}`}
            hit={hit}
            onOpen={() => {
              if (searchId) trackSearchClick({ searchId, itemType: hit.type, itemId: hit.id, position });
            }}
          />
        ))}
      </Listing>
    </VerticalScroll>
  );
}
