import { StoreProductCard } from "@/components/Cards/ProductCards";
import { CategoryPage } from "@/components/Patterns/Catalog";
import useCategoryListing from "@/hooks/useCategoryListing";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { STORE_PRODUCT_FILTERS } from "../constants/filters";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-4.jpg");

type Params = { slug: string; name?: string; catSlug: string; catName?: string };

export default function StoreSubcategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name, catSlug, catName } = useLocalSearchParams<Params>();
  const { items, ...list } = useCategoryListing("storeSubCategory", slug);
  const category = catName ? { slug: catSlug, name: catName } : null;

  return (
    <CategoryPage
      list={list}
      title={name ?? list.category?.translation?.name ?? t("products")}
      subtitle={t("storeSubcategorySubtitle")}
      wallpaper={WALLPAPER}
      parents={[
        { label: t("stores"), href: "/(stores)" },
        ...(category ? [{ label: category.name, href: routes.storeCategory(category) }] : []),
      ]}
      listTitle={t("products")}
      filterFields={STORE_PRODUCT_FILTERS}
      empty={t("noProductsYet")}
    >
      {items.map((product) => (
        <StoreProductCard key={product.id} product={product} />
      ))}
    </CategoryPage>
  );
}
