import { ServiceCard } from "@/components/Cards/ProductCards";
import { CategoryPage } from "@/components/Patterns/Catalog";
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
  const { translation, category: fallbackName, subcategories = [] } = list.category ?? {};
  const category = { slug, name: name ?? translation?.category ?? fallbackName ?? t("services") };

  return (
    <CategoryPage
      list={list}
      title={category.name}
      subtitle={t("serviceCategorySubtitle")}
      wallpaper={WALLPAPER}
      parents={[{ label: t("services"), href: "/(services)" }]}
      links={{
        title: t("subcategories"),
        items: subcategories.flatMap(({ translation: sub }) =>
          sub
            ? [
                {
                  name: sub.subCategory,
                  href: routes.serviceSubcategory({ slug: sub.slug, name: sub.subCategory }, category),
                },
              ]
            : [],
        ),
      }}
      listTitle={t("services")}
      empty={t("noServices")}
    >
      {items.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </CategoryPage>
  );
}
