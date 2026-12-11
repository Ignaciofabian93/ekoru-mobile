import CardSkeleton from "@/components/Cards/ProductCards/CardSkeleton";
import StoreProductCard from "@/components/Cards/ProductCards/StoreProductCard";
import { CardRail } from "@/components/Patterns/CardRail/CardRail";
import { SectionHeader } from "@/components/Patterns/SectionHeader/SectionHeader";
import { Text } from "@/components/Primitives/Text/Text";
import { router } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useHomeStoreProducts } from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";
import { PRODUCT_CARD_WIDTH } from "./MarketplaceHighlight";

/** Sustainable store products on the home screen (web `StoreProductsHighlight`). */
export default function StoreProductsHighlight() {
  const { t } = useTranslation(NAMESPACE);
  const { products, loading } = useHomeStoreProducts();

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t("storeProducts.title")}
        subtitle={t("storeProducts.subtitle")}
        action={{ label: t("storeProducts.seeAll"), onPress: () => router.push("/(stores)") }}
      />
      <CardRail
        items={products}
        loading={loading}
        itemWidth={PRODUCT_CARD_WIDTH}
        keyExtractor={(p) => String(p.id)}
        renderSkeleton={() => <CardSkeleton />}
        empty={<Text size="sm">{t("storeProducts.noProducts")}</Text>}
        renderItem={(product) => (
          <StoreProductCard
            product={product}
            onPress={() =>
              router.push({ pathname: "/store-product/[id]", params: { id: String(product.id) } })
            }
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 24,
  },
});
