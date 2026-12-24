import { MarketplaceCard } from "@/components/Cards/ProductCards";
import { CategoryPage } from "@/components/Patterns/Catalog";
import useCategoryListing from "@/hooks/useCategoryListing";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { PRODUCT_FILTERS } from "../constants/filters";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-2.jpg");

export default function DepartmentScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { items, ...list } = useCategoryListing("department", slug);
  const department = { slug, name: name ?? list.category?.translation.name ?? t("department") };

  return (
    <CategoryPage
      list={list}
      title={department.name}
      subtitle={t("departmentSubtitle")}
      wallpaper={WALLPAPER}
      parents={[{ label: t("marketplace"), href: "/(marketplace)" }]}
      links={{
        title: t("categories"),
        items: (list.category?.departmentCategory ?? []).map(({ translation }) => ({
          name: translation.name,
          href: routes.departmentCategory(translation, department),
        })),
      }}
      listTitle={t("products")}
      filterFields={PRODUCT_FILTERS}
      empty={t("noProductsSubtitle", { categoryName: department.name })}
    >
      {items.map((product) => (
        <MarketplaceCard key={product.id} product={product} />
      ))}
    </CategoryPage>
  );
}
