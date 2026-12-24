import { MarketplaceCard, ServiceCard, StoreProductCard } from "@/components/Cards/ProductCards";
import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import {
  CardGrid,
  MainLayout,
  PageBody,
  ScreenSection,
  SectionHeader,
  VerticalScroll,
} from "@/components/Layout";
import { ProfileCover, ProfileIdentity } from "@/components/Patterns/ProfileHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import { Text } from "@/components/Primitives/Text/Text";
import { colors } from "@/design/tokens";
import useProfileData from "@/hooks/useProfileData";
import { cleanText } from "@/utils/formatters";
import { useLocalSearchParams } from "expo-router";
import { MapPin, PackageOpen } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import useSellerStorefront from "../hooks/useSellerStorefront";
import { NAMESPACE } from "../i18n";
import SellerInfo from "../ui/SellerInfo";
import SellerStats from "../ui/SellerStats";

const TABS = ["listings", "info"] as const;

/** The page of a person, a store or a service provider. */
export default function SellerScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { seller, products, storeProducts, services, categoryCount, ...query } = useSellerStorefront(id);
  const [tab, setTab] = useState<(typeof TABS)[number]>("listings");
  const { person, business, location } = useProfileData(seller);
  const about = cleanText(person?.bio ?? business?.description);
  const listingCount = products.length + storeProducts.length + services.length;

  return (
    <MainLayout>
      {seller ? (
        <>
          <ProfileCover seller={seller} />
          <ProfileIdentity seller={seller}>
            {location ? (
              <View className="flex flex-row items-center gap-1.5">
                <MapPin size={14} strokeWidth={2} color={colors.foregroundSecondary} />
                <Text size="sm" color="secondary" className="shrink">
                  {location}
                </Text>
              </View>
            ) : null}
            {about ? (
              <Text size="sm" color="secondary" align="center" className="leading-5">
                {about}
              </Text>
            ) : null}
          </ProfileIdentity>
          <View className="flex flex-col gap-4 px-4 pt-5">
            {query.loading ? null : (
              <SellerStats listings={listingCount} categories={categoryCount} createdAt={seller.createdAt} />
            )}
            <SegmentedTabs
              options={TABS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
              value={tab}
              onChange={setTab}
            />
          </View>
        </>
      ) : null}
      {seller && tab === "info" ? (
        <PageBody>
          <SellerInfo seller={seller} />
        </PageBody>
      ) : listingCount === 0 ? (
        <ListPlaceholder
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          empty={{
            fill: true,
            icon: PackageOpen,
            title: t("catalog.empty"),
            description: t("catalog.emptyHint"),
          }}
        />
      ) : (
        <VerticalScroll>
          <Shelf title={t("catalog.title")}>
            {products.map((product) => (
              <MarketplaceCard key={product.id} product={product} />
            ))}
          </Shelf>
          <Shelf title={t("storeCatalog.title")}>
            {storeProducts.map((product) => (
              <StoreProductCard key={product.id} product={product} />
            ))}
          </Shelf>
          <Shelf title={t("serviceCatalog.title")}>
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </Shelf>
        </VerticalScroll>
      )}
    </MainLayout>
  );
}

/** One kind of listing; nothing when the seller has none. */
function Shelf({ title, children }: { title: string; children: ReactNode[] }) {
  if (children.length === 0) return null;
  return (
    <ScreenSection>
      <SectionHeader title={title} />
      <CardGrid>{children}</CardGrid>
    </ScreenSection>
  );
}
