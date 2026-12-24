import { BusinessRail } from "@/components/Cards/BusinessCard";
import { MarketplaceRail, StoreProductRail } from "@/components/Cards/ProductCards";
import { LoadErrorLine } from "@/components/Feedback/LoadError/LoadError";
import { ScreenSection, SectionContent, SectionHeader } from "@/components/Layout";
import { NAMESPACE as NAVIGATION_NAMESPACE } from "@/components/Navigation/i18n";
import SectionCard from "@/components/Patterns/SectionCard/SectionCard";
import MainButton from "@/components/Primitives/Button/MainButton";
import ChipGroup from "@/components/Primitives/Chip/ChipGroup";
import IconTile from "@/components/Primitives/IconTile/IconTile";
import { Text } from "@/components/Primitives/Text/Text";
import { Title } from "@/components/Primitives/Title/Title";
import { EXPLORE_RADIUS_OPTIONS_KM } from "@/constants/explore";
import useComunaDetection, { type ComunaDetectionStatus } from "@/hooks/useComunaDetection";
import useExploreLocationStore, { type ExploreLocation } from "@/store/useExploreLocationStore";
import { locationStatusMessage } from "@/utils/locationStatusMessage";
import { LocateFixed, MapPin } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import {
  useHomeBusinesses,
  useHomeProducts,
  useHomeStoreProducts,
  useNearbyCounties,
} from "../hooks/useHomeData";
import { NAMESPACE } from "../i18n";

/** What there is around the user, once they share where they are. */
export default function NearbySection() {
  const location = useExploreLocationStore((s) => s.location);
  const isHydrated = useExploreLocationStore((s) => s.isHydrated);
  const { status, detect } = useComunaDetection();

  if (!isHydrated) return null;
  if (!location) return <NearbyPrompt status={status} onDetect={() => void detect()} />;
  return <NearbyContent location={location} isLocating={status === "locating"} detect={detect} />;
}

const StatusMessage = ({ children }: { children: string }) =>
  children ? (
    <Text size="sm" weight="semibold" color="primaryDark" accessibilityLiveRegion="polite">
      {children}
    </Text>
  ) : null;

interface NearbyPromptProps {
  status: ComunaDetectionStatus;
  onDetect: () => void;
}

const NearbyPrompt = ({ status, onDetect }: NearbyPromptProps) => {
  const { t } = useTranslation(NAMESPACE);
  const { t: tNav } = useTranslation(NAVIGATION_NAMESPACE);

  return (
    <SectionCard>
      <IconTile icon={MapPin} />
      <View className="flex flex-col gap-1">
        <Title level="h2" size="h5" weight="semibold">
          {t("nearby.prompt.title")}
        </Title>
        <Text size="sm" color="secondary">
          {t("nearby.prompt.text")}
        </Text>
        <StatusMessage>{locationStatusMessage(status, tNav)}</StatusMessage>
      </View>
      <MainButton
        text={t("nearby.prompt.useLocation")}
        leftIcon={LocateFixed}
        loading={status === "locating"}
        onPress={onDetect}
        fullWidth
      />
    </SectionCard>
  );
};

interface NearbyContentProps {
  location: ExploreLocation;
  isLocating: boolean;
  detect: () => Promise<ComunaDetectionStatus>;
}

const NearbyContent = ({ location, isLocating, detect }: NearbyContentProps) => {
  const { t } = useTranslation(NAMESPACE);
  const { t: tNav } = useTranslation(NAVIGATION_NAMESPACE);
  const radius = useExploreLocationStore((s) => s.radius);
  const setRadius = useExploreLocationStore((s) => s.setRadius);
  const { countyIds, error, refetch } = useNearbyCounties(location, radius);
  const [refreshStatus, setRefreshStatus] = useState<ComunaDetectionStatus>("idle");

  const refresh = async () => {
    if (isLocating) return;
    setRefreshStatus("idle");
    setRefreshStatus(await detect());
  };

  return (
    <ScreenSection>
      <SectionHeader
        title={t("nearby.title")}
        subtitle={
          <Text color="secondary">
            {t("nearby.subtitle", { radius: String(radius), county: location.county })}{" "}
            <Text
              onPress={() => void refresh()}
              accessibilityRole="button"
              accessibilityState={{ busy: isLocating }}
              weight="semibold"
              className="text-secondary-dark underline"
            >
              {isLocating ? tNav("location.locating") : t("nearby.refresh")}
            </Text>
          </Text>
        }
      >
        <StatusMessage>{locationStatusMessage(refreshStatus, tNav)}</StatusMessage>
      </SectionHeader>
      <View className="px-2">
        <ChipGroup
          label={t("nearby.radiusLabel")}
          options={EXPLORE_RADIUS_OPTIONS_KM.map((km) => ({
            value: km,
            label: t("nearby.radiusOption", { km: String(km) }),
          }))}
          value={radius}
          onChange={setRadius}
          size="sm"
        />
      </View>
      <SectionContent>
        {error ? (
          <LoadErrorLine onRetry={refetch} />
        ) : (
          <NearbyRails countyIds={countyIds} county={location.county} />
        )}
      </SectionContent>
    </ScreenSection>
  );
};

const NearbyRail = ({ title, children }: { title: string; children: ReactNode }) => (
  <View className="flex flex-col gap-2">
    <Title level="h3" size="h5" weight="semibold" className="mx-2">
      {title}
    </Title>
    {children}
  </View>
);

/** They wait for the ids of the comunas around. */
const NearbyRails = ({ countyIds, county }: { countyIds?: number[]; county: string }) => {
  const { t } = useTranslation(NAMESPACE);
  const radius = useExploreLocationStore((s) => s.radius);
  const nearby = { countyIds, skip: !countyIds };
  const forSale = useHomeProducts(false, nearby);
  const forExchange = useHomeProducts(true, nearby);
  const stores = useHomeBusinesses("store", nearby);
  const storeProducts = useHomeStoreProducts(nearby);
  const services = useHomeBusinesses("provider", nearby);

  const isLoaded = [forSale, forExchange, stores, storeProducts, services].every(
    ({ loading, error }) => !loading && !error,
  );
  const isEmpty = [
    forSale.products,
    forExchange.products,
    stores.businesses,
    storeProducts.products,
    services.businesses,
  ].every((items) => items.length === 0);

  if (isLoaded && isEmpty) return <NothingNearby county={county} />;

  const empty = t("nearby.railEmpty", { radius: String(radius) });

  return (
    <>
      <NearbyRail title={t("nearby.rails.marketplaceSale")}>
        <MarketplaceRail {...forSale} empty={empty} />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.marketplaceExchange")}>
        <MarketplaceRail {...forExchange} empty={empty} />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.stores")}>
        <BusinessRail cardType="store" {...stores} empty={empty} />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.storeProducts")}>
        <StoreProductRail {...storeProducts} empty={empty} />
      </NearbyRail>
      <NearbyRail title={t("nearby.rails.services")}>
        <BusinessRail cardType="provider" {...services} empty={empty} />
      </NearbyRail>
    </>
  );
};

/** One message for all the rails, with a wider radius to try. */
const NothingNearby = ({ county }: { county: string }) => {
  const { t } = useTranslation(NAMESPACE);
  const radius = useExploreLocationStore((s) => s.radius);
  const setRadius = useExploreLocationStore((s) => s.setRadius);
  const widerRadius = EXPLORE_RADIUS_OPTIONS_KM.find((km) => km > radius);

  return (
    <View className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border-strong p-5">
      <Text weight="semibold">{t("nearby.empty.title", { radius: String(radius), county })}</Text>
      <Text size="sm" color="secondary">
        {t(widerRadius ? "nearby.empty.text" : "nearby.empty.textAtMax")}
      </Text>
      {widerRadius ? (
        <MainButton
          text={t("nearby.empty.widen", { radius: String(widerRadius) })}
          variant="outline"
          size="sm"
          onPress={() => setRadius(widerRadius)}
        />
      ) : null}
    </View>
  );
};
