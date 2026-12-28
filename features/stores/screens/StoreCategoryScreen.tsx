import { StoreProductCard } from "@/components/Cards/ProductCards";
import { BusinessRow, CategoryPage, Filters } from "@/components/Patterns/Catalog";
import useCategoryListing from "@/hooks/useCategoryListing";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { STORE_PRODUCT_FILTERS } from "../constants/filters";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-3.jpg");

export default function StoreCategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { items, ...list } = useCategoryListing("storeCategory", slug);
  const category = { slug, name: name ?? list.category?.translation?.name ?? t("products") };

  return (
    <CategoryPage
      list={list}
      title={category.name}
      subtitle={t("storeCategorySubtitle")}
      wallpaper={WALLPAPER}
      parents={[{ label: t("stores"), href: "/(stores)" }]}
      businesses={
        <BusinessRow
          kind="stores"
          categoryId={list.category?.id}
          title={t("storesIn", { name: category.name })}
        />
      }
      links={list.category?.storeSubCategory.flatMap(({ translation }) =>
        translation ? { name: translation.name, href: routes.storeSubcategory(translation, category) } : [],
      )}
      listTitle={t("products")}
      filters={<Filters list={list} fields={STORE_PRODUCT_FILTERS} />}
      empty={t("noProductsYet")}
    >
      {items.map((product) => (
        <StoreProductCard key={product.id} product={product} />
      ))}
    </CategoryPage>
  );
}
