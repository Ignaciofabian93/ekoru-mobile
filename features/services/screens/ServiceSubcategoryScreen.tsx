import { ServiceCard } from "@/components/Cards/ProductCards";
import { BusinessRow, CategoryPage, Filters } from "@/components/Patterns/Catalog";
import useCategoryListing from "@/hooks/useCategoryListing";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-1.jpg");

type Params = { slug: string; name?: string; catSlug: string; catName?: string };

export default function ServiceSubcategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name, catSlug, catName } = useLocalSearchParams<Params>();
  const { items, ...list } = useCategoryListing("serviceSubCategory", slug);
  const { serviceCategoryId, translation, subCategory } = list.category ?? {};
  const category = catName ? { slug: catSlug, name: catName } : null;

  return (
    <CategoryPage
      list={list}
      title={name ?? translation?.subCategory ?? subCategory ?? t("services")}
      subtitle={t("serviceSubcategorySubtitle")}
      wallpaper={WALLPAPER}
      parents={[
        { label: t("services"), href: "/(services)" },
        ...(category ? [{ label: category.name, href: routes.serviceCategory(category) }] : []),
      ]}
      businesses={
        category ? (
          <BusinessRow
            kind="services"
            categoryId={serviceCategoryId}
            title={t("providersIn", { name: category.name })}
          />
        ) : undefined
      }
      listTitle={t("services")}
      filters={<Filters list={list} />}
      empty={t("noServices")}
    >
      {items.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </CategoryPage>
  );
}
