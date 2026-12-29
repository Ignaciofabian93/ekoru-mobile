import { MarketplaceCard } from "@/components/Cards/ProductCards";
import { MainLayout, VerticalScroll } from "@/components/Layout";
import { CategoryTiles, Filters, Listing } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { useTranslation } from "react-i18next";
import { PRODUCT_FILTERS } from "../constants/filters";
import useProducts from "../hooks/useProducts";
import { NAMESPACE } from "../i18n";

export default function MarketplaceScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { items, ...list } = useProducts();

  return (
    <MainLayout>
      <PageHero title={t("marketplace")} subtitle={t("headerSubtitle")} />
      <VerticalScroll>
        <CategoryTiles
          kind="marketplace"
          title={t("browseDepartments")}
          countAll={(count) => t("departments", { count })}
          countInside={(count) => t("categoryCount", { count })}
        />
        <Listing
          title={t("featuredProducts")}
          list={list}
          filters={<Filters list={list} fields={PRODUCT_FILTERS} />}
          empty={t("noProductsYet")}
        >
          {items.map((product) => (
            <MarketplaceCard key={product.id} product={product} />
          ))}
        </Listing>
      </VerticalScroll>
    </MainLayout>
  );
}
