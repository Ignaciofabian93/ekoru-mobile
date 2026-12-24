import EmptyState from "@/components/Feedback/EmptyState/EmptyState";
import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { MainLayout } from "@/components/Layout";
import { PAGE_PADDING } from "@/components/Layout/settings";
import { Pagination } from "@/components/Patterns/Catalog";
import Input from "@/components/Primitives/Input/Input";
import { Text } from "@/components/Primitives/Text/Text";
import { useLocalSearchParams } from "expo-router";
import { Search as SearchIcon } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, View } from "react-native";
import useSearch from "../hooks/useSearch";
import { NAMESPACE } from "../i18n";
import type { SearchResultItem } from "../types";
import SearchResultCard from "../ui/SearchResultCard";

export default function SearchScreen() {
  const { t } = useTranslation(NAMESPACE);
  // The header's search bar hands its term over.
  const { q = "" } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(q);
  const list = useRef<FlatList<SearchResultItem>>(null);
  const search = useSearch(query);
  const { items, pageInfo, searchId } = search;
  const term = query.trim();
  const results = term ? items : [];

  useEffect(() => {
    if (q) setQuery(q);
  }, [q]);

  const setPage = (page: number) => {
    search.setPage(page);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  };

  return (
    <MainLayout scroll={false}>
      <View className="pt-4 pb-3" style={{ paddingHorizontal: PAGE_PADDING }}>
        <Input
          type="search"
          leftIcon={SearchIcon}
          placeholder={t("placeholder")}
          accessibilityLabel={t("search")}
          value={query}
          onChangeText={setQuery}
          autoFocus={!q}
          returnKeyType="search"
        />
      </View>

      <FlatList
        ref={list}
        className="flex-1"
        data={results}
        keyExtractor={({ type, id }) => `${type}-${id}`}
        contentContainerClassName="grow gap-3 pb-10"
        contentContainerStyle={{ paddingHorizontal: PAGE_PADDING }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          pageInfo && results.length > 0 ? (
            <Text size="sm" color="secondary">
              {t("results", { count: pageInfo.totalCount })}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          term ? (
            <ListPlaceholder
              loading={search.loading}
              error={search.error}
              errorTitle={t("loadError")}
              onRetry={search.refetch}
              empty={{
                icon: SearchIcon,
                title: t("noResults", { query: term }),
                description: t("emptyHint"),
              }}
            />
          ) : (
            <EmptyState icon={SearchIcon} title={t("startTyping")} fill />
          )
        }
        ListFooterComponent={results.length > 0 ? <Pagination list={{ ...search, setPage }} /> : undefined}
        renderItem={({ item, index }) => (
          <SearchResultCard
            item={item}
            searchId={searchId}
            position={((pageInfo?.currentPage ?? 1) - 1) * search.pageSize + index + 1}
          />
        )}
      />
    </MainLayout>
  );
}
