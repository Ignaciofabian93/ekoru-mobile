import CardSkeleton from "@/components/Cards/ProductCards/CardSkeleton";
import MarketplaceCard from "@/components/Cards/ProductCards/MarketplaceCard";
import { CardRail } from "@/components/Patterns/CardRail/CardRail";
import { SectionHeader } from "@/components/Patterns/SectionHeader/SectionHeader";
import { Text } from "@/components/Primitives/Text/Text";
import type { Product } from "@/features/marketplace/types";
import { router } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useExchangeableProducts, useSaleProducts } from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";

/** A product card's width in a rail (web `w-46`). */
export const PRODUCT_CARD_WIDTH = 184;

interface ProductRowProps {
  /** Names the copy block under `marketplace.` for this row. */
  translationKey: "exchange" | "forSale";
  products: Product[];
  loading: boolean;
}

/**
 * One rail with its own heading. An empty row keeps its heading and says so,
 * rather than disappearing — the two rows are the shape of the section.
 */
function ProductRow({ translationKey, products, loading }: ProductRowProps) {
  const { t } = useTranslation(NAMESPACE);

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t(`marketplace.${translationKey}.title`)}
        subtitle={t(`marketplace.${translationKey}.subtitle`)}
        action={{ label: t("marketplace.seeAll"), onPress: () => router.push("/(marketplace)") }}
      />
      <CardRail
        items={products}
        loading={loading}
        itemWidth={PRODUCT_CARD_WIDTH}
        keyExtractor={(p) => String(p.id)}
        renderSkeleton={() => <CardSkeleton />}
        empty={<Text size="sm">{t(`marketplace.${translationKey}.empty`)}</Text>}
        renderItem={(product) => (
          <MarketplaceCard
            product={product}
            onPress={() => router.push({ pathname: "/product/[id]", params: { id: String(product.id) } })}
          />
        )}
      />
    </View>
  );
}

/**
 * The marketplace on the home screen, split by what the seller will accept —
 * a row open to swaps and a sale-only row (web `MarketplaceHighlight`).
 */
export default function MarketplaceHighlight() {
  const exchange = useExchangeableProducts();
  const sale = useSaleProducts();

  return (
    <>
      <ProductRow translationKey="exchange" products={exchange.products} loading={exchange.loading} />
      <ProductRow translationKey="forSale" products={sale.products} loading={sale.loading} />
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 24,
  },
});
