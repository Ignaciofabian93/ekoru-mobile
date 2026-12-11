import BusinessCard, {
  BUSINESS_CARD_WIDTH,
  BusinessCardSkeleton,
} from "@/components/Cards/BusinessCard/BusinessCard";
import { CardRail } from "@/components/Patterns/CardRail/CardRail";
import { SectionHeader } from "@/components/Patterns/SectionHeader/SectionHeader";
import { Text } from "@/components/Primitives/Text/Text";
import { router } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useHomeBusinesses } from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";

/**
 * Eco stores or eco services on the home screen — the web app's
 * `StoresHighlight` / `ServicesHighlight`: a rail of business cards.
 */
export default function BusinessHighlight({ kind }: { kind: "store" | "provider" }) {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { businesses, counts, loading } = useHomeBusinesses(kind, i18n.language);
  const copy = kind === "store" ? "stores" : "services";

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t(`${copy}.title`)}
        subtitle={t(`${copy}.subtitle`)}
        action={{
          label: t(`${copy}.seeAll`),
          onPress: () => router.push(kind === "store" ? "/(stores)" : "/(services)"),
        }}
      />
      <CardRail
        items={businesses}
        loading={loading}
        itemWidth={BUSINESS_CARD_WIDTH}
        skeletonCount={2}
        keyExtractor={(b) => String(b.id)}
        renderSkeleton={() => <BusinessCardSkeleton />}
        empty={<Text size="sm">{t(kind === "store" ? "stores.noStores" : "services.noServices")}</Text>}
        renderItem={(business) => (
          <BusinessCard
            cardType={kind}
            business={business}
            count={counts[business.id]}
            onPress={() => router.push({ pathname: "/seller/[id]", params: { id: String(business.id) } })}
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
