import IconButton from "@/components/Primitives/Button/IconButton";
import Chip from "@/components/Primitives/Chip/Chip";
import Select from "@/components/Primitives/Select/Select";
import { Text } from "@/components/Primitives/Text/Text";
import { PAGE_SIZES } from "@/constants/settings";
import type { PageInfo } from "@/types/general";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { NAMESPACE } from "../i18n";

interface PaginationProps {
  /** A list the server pages: `useListFilters` plus the `pageInfo` of its query. */
  list: {
    pageInfo?: PageInfo;
    pageSize: number;
    setPage: (page: number) => void;
    setPageSize: (pageSize: number) => void;
  };
}

const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => start + i);

/** The first page, the last one and the current one with its neighbors; a null stands for a gap. */
function visiblePages(page: number, total: number): (number | null)[] {
  if (total <= 5) return range(1, total);
  const start = Math.min(Math.max(page - 1, 2), total - 3);
  const end = Math.max(Math.min(page + 1, total - 1), 4);
  return [1, start > 2 ? null : [], range(start, end), end < total - 1 ? null : [], total].flat();
}

/** The way to the other pages of a list; nothing when it all fits in one. */
export default function Pagination({ list }: PaginationProps) {
  const { t } = useTranslation(NAMESPACE);
  const { pageInfo, pageSize, setPage, setPageSize } = list;

  if (!pageInfo || pageInfo.totalCount <= PAGE_SIZES[0]) return null;
  const { currentPage, totalPages } = pageInfo;

  return (
    <View className="mx-2 flex flex-col gap-4 border-t border-border-strong pt-4">
      <View className="flex flex-row items-center justify-between gap-2">
        <IconButton
          icon={ChevronLeft}
          label={t("pages.previous")}
          onPress={() => setPage(currentPage - 1)}
          variant="outline"
          disabled={currentPage <= 1}
        />
        <View className="flex flex-1 flex-row flex-wrap items-center justify-center gap-1.5">
          {visiblePages(currentPage, totalPages).map((page, index) =>
            page === null ? (
              <Text key={`gap-${index}`} size="sm" color="tertiary">
                …
              </Text>
            ) : (
              <Chip
                key={page}
                label={String(page)}
                accessibilityLabel={t("pages.page", { page })}
                role="radio"
                selected={page === currentPage}
                onPress={() => setPage(page)}
                className="min-w-9 px-2"
              />
            ),
          )}
        </View>
        <IconButton
          icon={ChevronRight}
          label={t("pages.next")}
          onPress={() => setPage(currentPage + 1)}
          variant="outline"
          disabled={currentPage >= totalPages}
        />
      </View>

      <View className="flex flex-row items-center justify-end gap-3">
        <Text size="sm" color="secondary">
          {t("pages.perPage")}
        </Text>
        <View className="w-1/3">
          <Select
            size="sm"
            options={PAGE_SIZES.map((value) => ({ value, label: String(value) }))}
            value={pageSize}
            onChange={(value) => setPageSize(Number(value))}
            searchEnabled={false}
          />
        </View>
      </View>
    </View>
  );
}
