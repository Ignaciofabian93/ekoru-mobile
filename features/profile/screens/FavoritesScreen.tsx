import {
  CardSkeleton,
  MarketplaceCard,
  ServiceCard,
  StoreProductCard,
} from "@/components/Cards/ProductCards";
import ListPlaceholder from "@/components/Feedback/ListPlaceholder/ListPlaceholder";
import { CardGrid, MainLayout, VerticalScroll } from "@/components/Layout";
import { Pagination } from "@/components/Patterns/Catalog";
import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import SegmentedTabs from "@/components/Patterns/SegmentedTabs/SegmentedTabs";
import useAppRouter from "@/hooks/useAppRouter";
import type { Href } from "expo-router";
import { Heart } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import useFavorites, { FAVORITES_TABS, type FavoritesTab } from "../hooks/useFavorites";
import { NAMESPACE } from "../ui/favorites/i18n";

/** Where there is something to like. */
const SECTIONS: Record<FavoritesTab, Href> = {
  products: "/(marketplace)",
  stores: "/(stores)",
  services: "/(services)",
};

export default function FavoritesScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { navigate } = useAppRouter();
  const favorites = useFavorites();
  const { tab, loading, error, refetch } = favorites;

  const cards = [
    ...favorites.products.map((product) => <MarketplaceCard key={product.id} product={product} />),
    ...favorites.storeProducts.map((product) => <StoreProductCard key={product.id} product={product} />),
    ...favorites.services.map((service) => <ServiceCard key={service.id} service={service} />),
  ];

  return (
    <MainLayout>
      <GradientHeader icon={Heart} tone="purple" title={t("header.title")} subtitle={t("header.subtitle")} />
      <VerticalScroll className="gap-5 pt-5">
        <SegmentedTabs
          options={FAVORITES_TABS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
          value={tab}
          onChange={favorites.changeTab}
          tone="violet"
          className="mx-2"
        />
        {cards.length > 0 || loading ? (
          <CardGrid loading={loading} skeleton={CardSkeleton}>
            {cards}
          </CardGrid>
        ) : (
          <ListPlaceholder
            error={error}
            errorTitle={t("loadError")}
            onRetry={refetch}
            empty={{
              icon: Heart,
              tone: "violet",
              title: t("empty.title"),
              description: t("empty.description"),
              action: { label: t("empty.browse"), onPress: () => navigate(SECTIONS[tab]) },
            }}
          />
        )}
        <Pagination list={favorites} />
      </VerticalScroll>
    </MainLayout>
  );
}
