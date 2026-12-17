import { GET_MARKETPLACE_CATALOG } from "@/graphql/marketplace/queries";
import { apiLanguage } from "@/i18n/locale";
import { useQuery } from "@apollo/client/react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// Mirrors the MarketplaceCatalogItem GraphQL type from CATALOG_ITEM_FIELDS_FRAGMENT
type CatalogProductCategory = {
  id: number;
  name: string;
  slug: string;
};

type CatalogCategory = {
  id: number;
  name: string;
  slug: string;
  productCategories?: CatalogProductCategory[] | null;
};

type CatalogItem = {
  id: number;
  name: string;
  slug: string;
  categories?: CatalogCategory[] | null;
};

type L3Item = { label: string; route: string };
type L2Item = { label: string; route: string; children?: L3Item[] };
export type L1Item = { label: string; route: string; children?: L2Item[] };

// Maps the flat catalog response into the L1 > L2 > L3 accordion structure:
//   Department > DepartmentCategory > ProductCategory
function mapCatalogToAccordion(items: CatalogItem[]): L1Item[] {
  return items.map((dept) => ({
    label: dept.name,
    route: `/(tabs)/marketplace?dept=${dept.slug}`,
    children: (dept.categories ?? []).map((cat) => ({
      label: cat.name,
      route: `/(tabs)/marketplace?deptCat=${cat.slug}`,
      children: (cat.productCategories ?? []).map((pc) => ({
        label: pc.name,
        route: `/(tabs)/marketplace?cat=${pc.slug}`,
      })),
    })),
  }));
}

// `enabled` should be false until the drawer has been opened at least once.
// This prevents firing a network request on app startup since the Drawer is
// always mounted in the layout tree even when hidden.
export function useDrawerMarketplace(enabled: boolean) {
  const { i18n } = useTranslation();
  const language = apiLanguage(i18n.language);

  const { data } = useQuery<{ getMarketplaceCatalog: CatalogItem[] }>(GET_MARKETPLACE_CATALOG, {
    variables: { language },
    fetchPolicy: "cache-first",
    skip: !enabled,
  });
  // Memoize the mapped result so the array reference is stable between renders.
  // mapCatalogToAccordion is only re-run when the raw API data actually changes.
  const items = useMemo<L1Item[]>(
    () => (data?.getMarketplaceCatalog ? mapCatalogToAccordion(data.getMarketplaceCatalog) : []),

    [data?.getMarketplaceCatalog],
  );

  return { items };
}
