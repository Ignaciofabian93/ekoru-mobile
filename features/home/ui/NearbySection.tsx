import BusinessCard, {
  BUSINESS_CARD_WIDTH,
  BusinessCardSkeleton,
} from "@/components/Cards/BusinessCard/BusinessCard";
import CardSkeleton from "@/components/Cards/ProductCards/CardSkeleton";
import MarketplaceCard from "@/components/Cards/ProductCards/MarketplaceCard";
import StoreProductCard from "@/components/Cards/ProductCards/StoreProductCard";
import { NAMESPACE as NAVIGATION_NAMESPACE } from "@/components/Navigation/i18n";
import { CardRail } from "@/components/Patterns/CardRail/CardRail";
import { RadiusPicker } from "@/components/Patterns/RadiusPicker/RadiusPicker";
import MainButton from "@/components/Primitives/Button/MainButton";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { EXPLORE_RADIUS_OPTIONS_KM, type ExploreRadiusKm } from "@/constants/explore";
import { borderRadius, colors, fontFamily, fontSize, spacing } from "@/design/tokens";
import { type ComunaDetectionStatus, useComunaDetection } from "@/hooks/useComunaDetection";
import useExploreLocationStore from "@/store/useExploreLocationStore";
import { locationStatusMessage } from "@/utils/locationStatusMessage";
import { router } from "expo-router";
import { LocateFixed, MapPin } from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text as RNText, StyleSheet, View } from "react-native";
import {
  useHomeBusinesses,
  useHomeStoreProducts,
  useNearbyCounties,
  useNearbyMarketplaceProducts,
} from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";
import { PRODUCT_CARD_WIDTH } from "./MarketplaceHighlight";

/**
 * "Near you" (web `NearbySection`): marketplace items, stores, store products
 * and service providers from the comunas within the chosen radius of where
 * the user explores. Without a location it asks for the user's position.
 */
export default function NearbySection() {
  const { t, i18n } = useTranslation(NAMESPACE);
  const { t: tNav } = useTranslation(NAVIGATION_NAMESPACE);
  const location = useExploreLocationStore((s) => s.location);
  const radius = useExploreLocationStore((s) => s.radius);
  const setRadius = useExploreLocationStore((s) => s.setRadius);
  const isHydrated = useExploreLocationStore((s) => s.isHydrated);
  const { status, detect } = useComunaDetection();
  const nearby = useNearbyCounties(location, radius, i18n.language);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  // Nothing until the stored location is read, so a returning user never sees
  // the prompt flash before their rails.
  if (!isHydrated) return null;

  if (!location) {
    return <NearbyPrompt status={status} onDetect={() => void detect()} />;
  }

  const locating = status === "locating";
  const widerRadius = EXPLORE_RADIUS_OPTIONS_KM.find((km) => km > radius);

  const refresh = async () => {
    if (locating) return;
    setRefreshError(null);
    const result = await detect();
    if (result !== "detected") setRefreshError(locationStatusMessage(result, tNav));
  };

  return (
    <View style={styles.section} accessibilityLabel={t("nearby.title")}>
      <View style={styles.header}>
        <Title level="h2" size="h4" weight="semibold">
          {t("nearby.title")}
        </Title>
        <Text size="base" color="secondary">
          {t("nearby.subtitle", { radius: String(radius), county: location.county })}{" "}
          <RNText
            onPress={() => void refresh()}
            accessibilityRole="button"
            accessibilityState={{ busy: locating }}
            style={styles.link}
          >
            {locating ? tNav("location.locating") : t("nearby.refresh")}
          </RNText>
        </Text>
        {refreshError ? (
          <Text size="sm" weight="semibold" color="primaryDark" accessibilityLiveRegion="polite">
            {refreshError}
          </Text>
        ) : null}
        <RadiusPicker
          options={EXPLORE_RADIUS_OPTIONS_KM}
          value={radius}
          onChange={setRadius}
          label={t("nearby.radiusLabel")}
          formatOption={(km) => t("nearby.radiusOption", { km: String(km) })}
        />
      </View>

      {nearby.error ? (
        <Text size="sm" color="secondary">
          {t("nearby.error")}
        </Text>
      ) : (
        <NearbyResults
          countyIds={nearby.countyIds}
          radius={radius}
          county={location.county}
          language={i18n.language}
          widerRadius={widerRadius}
          onWiden={widerRadius ? () => setRadius(widerRadius) : undefined}
        />
      )}
    </View>
  );
}

/** Asks for the user's position. */
function NearbyPrompt({
  status,
  onDetect,
}: {
  status: ComunaDetectionStatus;
  onDetect: () => void;
}) {
  const { t } = useTranslation(NAMESPACE);
  const { t: tNav } = useTranslation(NAVIGATION_NAMESPACE);
  const message = status === "detected" ? "" : locationStatusMessage(status, tNav);

  return (
    <View style={styles.prompt}>
      <View style={styles.promptIcon}>
        <MapPin size={24} strokeWidth={2} color={colors.primaryDark} />
      </View>
      <View style={styles.promptText}>
        <Title level="h2" size="h5" weight="semibold">
          {t("nearby.prompt.title")}
        </Title>
        <Text size="sm" color="secondary">
          {t("nearby.prompt.text")}
        </Text>
        {message ? (
          <Text size="sm" weight="semibold" color="primaryDark" accessibilityLiveRegion="polite">
            {message}
          </Text>
        ) : null}
      </View>
      <MainButton
        text={t("nearby.prompt.useLocation")}
        leftIcon={LocateFixed}
        loading={status === "locating"}
        onPress={onDetect}
        fullWidth
      />
    </View>
  );
}

/** One kind of thing nearby: a level-3 heading over its rail. */
function NearbyRail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.rail}>
      <Title level="h3" size="h5" weight="semibold">
        {title}
      </Title>
      {children}
    </View>
  );
}

/**
 * The five rails. Their queries wait for the comuna ids; when every rail comes
 * back empty, one message offers a wider radius instead of five "nothing here".
 */
function NearbyResults({
  countyIds,
  radius,
  county,
  language,
  widerRadius,
  onWiden,
}: {
  countyIds?: number[];
  radius: ExploreRadiusKm;
  county: string;
  language: string;
  widerRadius?: ExploreRadiusKm;
  onWiden?: () => void;
}) {
  const { t } = useTranslation(NAMESPACE);
  const skip = !countyIds;
  const forSale = useNearbyMarketplaceProducts(countyIds, false);
  const forExchange = useNearbyMarketplaceProducts(countyIds, true);
  const stores = useHomeBusinesses("store", language, { countyIds, skip });
  const storeProducts = useHomeStoreProducts({ countyIds, skip });
  const services = useHomeBusinesses("provider", language, { countyIds, skip });

  const anyLoading =
    skip ||
    forSale.loading ||
    forExchange.loading ||
    stores.loading ||
    storeProducts.loading ||
    services.loading;
  const allEmpty = [
    forSale.products,
    forExchange.products,
    stores.businesses,
    storeProducts.products,
    services.businesses,
  ].every((items) => items.length === 0);

  if (!anyLoading && allEmpty) {
    return (
      <View style={styles.emptyAll}>
        <Text size="base" weight="semibold">
          {t("nearby.empty.title", { radius: String(radius), county })}
        </Text>
        <Text size="sm" color="secondary">
          {t(onWiden ? "nearby.empty.text" : "nearby.empty.textAtMax")}
        </Text>
        {onWiden && widerRadius ? (
          <MainButton
            text={t("nearby.empty.widen", { radius: String(widerRadius) })}
            variant="outline"
            size="sm"
            onPress={onWiden}
          />
        ) : null}
      </View>
    );
  }

  const empty = (
    <Text size="sm" color="secondary">
      {t("nearby.railEmpty", { radius: String(radius) })}
    </Text>
  );
  const openProduct = (id: string | number) =>
    router.push({ pathname: "/product/[id]", params: { id: String(id) } });
  const openSeller = (id: string | number) =>
    router.push({ pathname: "/seller/[id]", params: { id: String(id) } });

  return (
    <View style={styles.results}>
      <NearbyRail title={t("nearby.rails.marketplaceSale")}>
        <CardRail
          items={forSale.products}
          loading={skip || forSale.loading}
          itemWidth={PRODUCT_CARD_WIDTH}
          keyExtractor={(p) => String(p.id)}
          renderSkeleton={() => <CardSkeleton />}
          empty={empty}
          renderItem={(product) => (
            <MarketplaceCard product={product} onPress={() => openProduct(product.id)} />
          )}
        />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.marketplaceExchange")}>
        <CardRail
          items={forExchange.products}
          loading={skip || forExchange.loading}
          itemWidth={PRODUCT_CARD_WIDTH}
          keyExtractor={(p) => String(p.id)}
          renderSkeleton={() => <CardSkeleton />}
          empty={empty}
          renderItem={(product) => (
            <MarketplaceCard product={product} onPress={() => openProduct(product.id)} />
          )}
        />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.stores")}>
        <CardRail
          items={stores.businesses}
          loading={skip || stores.loading}
          itemWidth={BUSINESS_CARD_WIDTH}
          skeletonCount={2}
          keyExtractor={(b) => String(b.id)}
          renderSkeleton={() => <BusinessCardSkeleton />}
          empty={empty}
          renderItem={(business) => (
            <BusinessCard
              cardType="store"
              business={business}
              count={stores.counts[business.id]}
              onPress={() => openSeller(business.id)}
            />
          )}
        />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.storeProducts")}>
        <CardRail
          items={storeProducts.products}
          loading={skip || storeProducts.loading}
          itemWidth={PRODUCT_CARD_WIDTH}
          keyExtractor={(p) => String(p.id)}
          renderSkeleton={() => <CardSkeleton />}
          empty={empty}
          renderItem={(product) => (
            <StoreProductCard
              product={product}
              onPress={() =>
                router.push({ pathname: "/store-product/[id]", params: { id: String(product.id) } })
              }
            />
          )}
        />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.services")}>
        <CardRail
          items={services.businesses}
          loading={skip || services.loading}
          itemWidth={BUSINESS_CARD_WIDTH}
          skeletonCount={2}
          keyExtractor={(b) => String(b.id)}
          renderSkeleton={() => <BusinessCardSkeleton />}
          empty={empty}
          renderItem={(business) => (
            <BusinessCard
              cardType="provider"
              business={business}
              count={services.counts[business.id]}
              onPress={() => openSeller(business.id)}
            />
          )}
        />
      </NearbyRail>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing[6],
  },
  header: {
    gap: spacing[2],
  },
  link: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.base,
    color: colors.secondaryDark,
    textDecorationLine: "underline",
  },
  prompt: {
    gap: spacing[4],
    padding: spacing[5],
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.primaryLightBg,
  },
  promptIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  promptText: {
    gap: spacing[1],
  },
  results: {
    gap: spacing[8],
  },
  rail: {
    gap: spacing[3],
  },
  emptyAll: {
    alignItems: "flex-start",
    gap: spacing[3],
    padding: spacing[5],
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderLight,
  },
});
