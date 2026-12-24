import { useQuery } from "@apollo/client/react";
import type { Href } from "expo-router";
import type { DocumentNode } from "graphql";
import { useMemo } from "react";

import type { BlogCatalogCategory } from "@/features/blog/types";
import type { CommunityCategory } from "@/features/community/types";
import type { CatalogDepartment } from "@/features/marketplace/types";
import type { ServiceCatalogItem } from "@/features/services/types";
import type { StoreCatalogCategory } from "@/features/stores/types";
import { GET_BLOG_CATALOG } from "@/graphql/blog/queries";
import { GET_COMMUNITY_CATALOG } from "@/graphql/community/queries";
import { GET_MARKETPLACE_CATALOG } from "@/graphql/marketplace/queries";
import { GET_SERVICES_CATALOG } from "@/graphql/services/queries";
import { GET_STORES_CATALOG } from "@/graphql/stores/queries";
import { routes } from "@/utils/routes";
import useApiLanguage from "./useApiLanguage";

/** A category of any section, with its page and what it contains. */
export interface CatalogNode {
  id: number;
  name: string;
  href: Href;
  description?: string | null;
  children?: CatalogNode[];
}

interface CatalogData {
  getMarketplaceCatalog?: CatalogDepartment[];
  getStoreCatalog?: StoreCatalogCategory[];
  getServiceCatalog?: ServiceCatalogItem[];
  getCommunityCatalog?: CommunityCategory[];
  getBlogCatalog?: BlogCatalogCategory[];
}

interface Catalog {
  query: DocumentNode;
  toNodes: (data: CatalogData) => CatalogNode[] | undefined;
}

const CATALOGS = {
  marketplace: {
    query: GET_MARKETPLACE_CATALOG,
    toNodes: (data) =>
      data.getMarketplaceCatalog?.map(({ categories, ...department }) => ({
        ...department,
        href: routes.department(department),
        children: categories?.map(({ productCategories, ...category }) => ({
          ...category,
          href: routes.departmentCategory(category, department),
          children: productCategories?.map((productCategory) => ({
            ...productCategory,
            href: routes.productCategory(productCategory, category, department),
          })),
        })),
      })),
  },
  stores: {
    query: GET_STORES_CATALOG,
    toNodes: (data) =>
      data.getStoreCatalog?.map(({ subCategoryItems, ...category }) => ({
        ...category,
        href: routes.storeCategory(category),
        children: subCategoryItems?.map((subcategory) => ({
          ...subcategory,
          href: routes.storeSubcategory(subcategory, category),
        })),
      })),
  },
  services: {
    query: GET_SERVICES_CATALOG,
    toNodes: (data) =>
      data.getServiceCatalog?.map(({ subCategoryItems, ...category }) => ({
        ...category,
        href: routes.serviceCategory(category),
        children: subCategoryItems?.map((subcategory) => ({
          ...subcategory,
          href: routes.serviceSubcategory(subcategory, category),
        })),
      })),
  },
  community: {
    query: GET_COMMUNITY_CATALOG,
    toNodes: (data) =>
      data.getCommunityCatalog?.map(({ id, slug, description, category: name, subcategories }) => ({
        id,
        name,
        description,
        href: routes.communityCategory({ slug, name }),
        children: subcategories?.map((sub) => ({
          ...sub,
          name: sub.subcategory,
          href: routes.communitySubcategory({ slug: sub.slug, name: sub.subcategory }, { slug, name }),
        })),
      })),
  },
  blog: {
    query: GET_BLOG_CATALOG,
    toNodes: (data) => data.getBlogCatalog?.map((topic) => ({ ...topic, href: routes.blogCategory(topic) })),
  },
} satisfies Record<string, Catalog>;

export type CatalogKind = keyof typeof CATALOGS;

/** The category tree of a section, ready to link. */
export default function useCatalog(kind: CatalogKind, { skip = false }: { skip?: boolean } = {}) {
  const language = useApiLanguage();
  const { query, toNodes }: Catalog = CATALOGS[kind];
  const { data, loading, error, refetch } = useQuery<CatalogData>(query, { variables: { language }, skip });
  const categories = useMemo(() => (data && toNodes(data)) ?? [], [data, toNodes]);
  return { categories, loading, error, refetch };
}
