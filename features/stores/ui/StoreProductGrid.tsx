import { Pagination } from "@/components/Patterns/Pagination/Pagination";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import StoreProductCard from "@/components/Cards/ProductCards/StoreProductCard";
import { colors } from "@/design/tokens";
import { Leaf } from "lucide-react-native";
import { Dimensions, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";
import type { StoreListProduct } from "../types";

const GAP = 10;
const H_PADDING = 32;
const COLUMN_WIDTH = (Dimensions.get("window").width - H_PADDING - GAP) / 2;
const ITEMS_PER_PAGE_OPTIONS = [12, 24, 48];

interface Props {
  products: StoreListProduct[];
  page: number;
  totalPages: number;
  itemsPerPage: number;
  filteredCount: number;
  onGoToPage: (p: number) => void;
  onChangeItemsPerPage: (n: number) => void;
  onPressProduct?: (product: StoreListProduct) => void;
  emptyMessage?: string;
}

export default function StoreProductGrid({
  products,
  page,
  totalPages,
  itemsPerPage,
  filteredCount,
  onGoToPage,
  onChangeItemsPerPage,
  onPressProduct,
  emptyMessage,
}: Props) {
  const { t } = useTranslation(NAMESPACE);

  if (products.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Leaf size={32} color={colors.primary} strokeWidth={1.5} />
        </View>
        <Title level="h5" weight="semibold" align="center">
          {emptyMessage ?? t("noProductsFound")}
        </Title>
      </View>
    );
  }

  return (
    <View>
      <Text size="sm" color="tertiary" style={styles.count}>
        {t("showingResults", { shown: products.length, total: filteredCount })}
      </Text>

      <View style={styles.grid}>
        {products.map((product) => (
          <View key={product.id} style={styles.cell}>
            <StoreProductCard product={product} onPress={() => onPressProduct?.(product)} />
          </View>
        ))}
      </View>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onGoToPage}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={onChangeItemsPerPage}
        itemsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
        rowsLabel={t("rows")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  count: {
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
  },
  cell: {
    width: COLUMN_WIDTH,
  },
  empty: {
    marginTop: 60,
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 8,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
});
