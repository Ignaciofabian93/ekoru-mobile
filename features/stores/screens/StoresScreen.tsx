import { StoreProductCard } from "@/components/Cards/ProductCards";
import { MainLayout, VerticalScroll } from "@/components/Layout";
import { CategoryTiles, Filters, Listing } from "@/components/Patterns/Catalog";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { useTranslation } from "react-i18next";
import { STORE_PRODUCT_FILTERS } from "../constants/filters";
import useStoreProducts from "../hooks/useStoreProducts";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-2.jpg");

export default function StoresScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { items, ...list } = useStoreProducts();

  return (
    <MainLayout>
      <PageHero title={t("stores")} subtitle={t("headerSubtitle")} wallpaper={WALLPAPER} />
      <VerticalScroll>
        <CategoryTiles kind="stores" title={t("browseCategories")} />
        <Listing
          title={t("products")}
          list={list}
          filters={<Filters list={list} fields={STORE_PRODUCT_FILTERS} />}
          empty={t("noProductsYet")}
        >
          {items.map((product) => (
            <StoreProductCard key={product.id} product={product} />
          ))}
        </Listing>
      </VerticalScroll>
    </MainLayout>
  );
}
