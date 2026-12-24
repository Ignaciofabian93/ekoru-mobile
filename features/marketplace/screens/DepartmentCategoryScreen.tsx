import { MarketplaceCard } from "@/components/Cards/ProductCards";
import { CategoryPage } from "@/components/Patterns/Catalog";
import useCategoryListing from "@/hooks/useCategoryListing";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { PRODUCT_FILTERS } from "../constants/filters";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-3.jpg");

type Params = { slug: string; name?: string; deptSlug: string; deptName?: string };

export default function DepartmentCategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name, deptSlug, deptName } = useLocalSearchParams<Params>();
  const { items, ...list } = useCategoryListing("departmentCategory", slug);
  const department = { slug: deptSlug, name: deptName ?? t("department") };
  const category = { slug, name: name ?? list.category?.translation.name ?? t("products") };

  return (
    <CategoryPage
      list={list}
      title={category.name}
      subtitle={t("departmentCategorySubtitle")}
      wallpaper={WALLPAPER}
      parents={[
        { label: t("marketplace"), href: "/(marketplace)" },
        ...(deptSlug ? [{ label: department.name, href: routes.department(department) }] : []),
      ]}
      links={{
        title: t("subcategories"),
        items: (list.category?.productCategory ?? []).map(({ translation }) => ({
          name: translation.name,
          href: routes.productCategory(translation, category, department),
        })),
      }}
      listTitle={t("products")}
      filterFields={PRODUCT_FILTERS}
      empty={t("noProductsSubtitle", { categoryName: category.name })}
    >
      {items.map((product) => (
        <MarketplaceCard key={product.id} product={product} />
      ))}
    </CategoryPage>
  );
}
