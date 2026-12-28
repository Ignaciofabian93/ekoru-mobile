import { MarketplaceCard } from "@/components/Cards/ProductCards";
import { CategoryPage, Filters } from "@/components/Patterns/Catalog";
import useCategoryListing from "@/hooks/useCategoryListing";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { PRODUCT_FILTERS } from "../constants/filters";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-4.jpg");

type Params = {
  slug: string;
  name?: string;
  deptCatSlug: string;
  deptCatName?: string;
  deptSlug: string;
  deptName?: string;
};

export default function ProductCategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name, deptCatSlug, deptCatName, deptSlug, deptName } = useLocalSearchParams<Params>();
  const { items, ...list } = useCategoryListing("productCategory", slug);
  const title = name ?? list.category?.translation.name ?? t("products");
  const department = deptName ? { slug: deptSlug, name: deptName } : null;
  const category = deptCatName ? { slug: deptCatSlug, name: deptCatName } : null;

  return (
    <CategoryPage
      list={list}
      title={title}
      subtitle={t("productCategorySubtitle")}
      wallpaper={WALLPAPER}
      parents={[
        { label: t("marketplace"), href: "/(marketplace)" },
        ...(department ? [{ label: department.name, href: routes.department(department) }] : []),
        ...(department && category
          ? [{ label: category.name, href: routes.departmentCategory(category, department) }]
          : []),
      ]}
      listTitle={t("products")}
      filters={<Filters list={list} fields={PRODUCT_FILTERS} />}
      empty={t("noProductsSubtitle", { categoryName: title })}
    >
      {items.map((product) => (
        <MarketplaceCard key={product.id} product={product} />
      ))}
    </CategoryPage>
  );
}
