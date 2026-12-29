import { ServiceCard } from "@/components/Cards/ProductCards";
import { BusinessRow, CategoryPage, Filters } from "@/components/Patterns/Catalog";
import useCategoryListing from "@/hooks/useCategoryListing";
import { routes } from "@/utils/routes";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const WALLPAPER = require("@/assets/images/wallpaper-4.jpg");

export default function ServiceCategoryScreen() {
  const { t } = useTranslation(NAMESPACE);
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { items, ...list } = useCategoryListing("serviceCategory", slug);
  const { id, translation, category: fallbackName, subcategories } = list.category ?? {};
  const category = { slug, name: name ?? translation?.category ?? fallbackName ?? t("services") };

  return (
    <CategoryPage
      list={list}
      title={category.name}
      subtitle={t("serviceCategorySubtitle")}
      wallpaper={WALLPAPER}
      parents={[{ label: t("services"), href: "/(services)" }]}
      businesses={
        <BusinessRow kind="services" categoryId={id} title={t("providersIn", { name: category.name })} />
      }
      links={subcategories?.flatMap(({ translation: sub }) => {
        if (!sub) return [];
        const subcategory = { slug: sub.slug, name: sub.subCategory };
        return { name: sub.subCategory, href: routes.serviceSubcategory(subcategory, category) };
      })}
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
