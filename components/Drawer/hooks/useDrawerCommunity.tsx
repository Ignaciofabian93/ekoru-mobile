import { useQuery } from "@apollo/client/react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { GET_COMMUNITY_CATALOG } from "@/graphql/community/queries";
import { apiLanguage } from "@/i18n/locale";

// Mirrors GET_COMMUNITY_CATALOG: the community catalog names its fields
// `category` / `subcategories` / `subcategory`, unlike the other catalogs.
type CommunitySubCategoryItem = {
  id: number;
  subcategory: string;
  slug: string;
};

type CommunityCatalogItem = {
  id: number;
  category: string;
  slug: string;
  subcategories?: CommunitySubCategoryItem[] | null;
};

type L2Item = { label: string; route: string };
export type L1Item = { label: string; route: string; children?: L2Item[] };

// Maps the catalog response into the L1 > L2 accordion structure:
//   CommunityCatalogItem > CommunitySubCategoryItem
function mapCatalogToAccordion(items: CommunityCatalogItem[]): L1Item[] {
  return items.map((cat) => ({
    label: cat.category,
    route: `/(tabs)/community?cat=${cat.slug}`,
    children: (cat.subcategories ?? []).map((sub) => ({
      label: sub.subcategory,
      route: `/(tabs)/community?sub=${sub.slug}`,
    })),
  }));
}

// `enabled` should be false until the drawer has been opened at least once.
export function useDrawerCommunity(enabled: boolean) {
  const { i18n } = useTranslation();
  const language = apiLanguage(i18n.language);

  const { data } = useQuery<{ getCommunityCatalog: CommunityCatalogItem[] }>(
    GET_COMMUNITY_CATALOG,
    {
      variables: { language },
      fetchPolicy: "cache-first",
      skip: !enabled,
    },
  );

  const items = useMemo<L1Item[]>(
    () =>
      data?.getCommunityCatalog
        ? mapCatalogToAccordion(data.getCommunityCatalog)
        : [],
     
    [data?.getCommunityCatalog],
  );

  return { items };
}
