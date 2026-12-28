import { MarketplaceCard } from "@/components/Cards/ProductCards";
import { MainLayout, VerticalScroll } from "@/components/Layout";
import { Filters, Listing } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { useTranslation } from "react-i18next";
import { PRODUCT_FILTERS } from "../constants/filters";
import useProducts from "../hooks/useProducts";
import { NAMESPACE } from "../i18n";
import DepartmentsSection from "../ui/DepartmentsSection";

export default function MarketplaceScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { items, ...list } = useProducts();

  return (
    <MainLayout>
      <PageHero title={t("marketplace")} subtitle={t("headerSubtitle")} />
      <VerticalScroll>
        <DepartmentsSection />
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
