import type { DocumentNode } from "graphql";

import type { Department, DepartmentCategory, Product, ProductCategory } from "@/features/marketplace/types";
import type { ServiceCategoryDetail, ServiceNode, ServiceSubCategoryDetail } from "@/features/services/types";
import type { StoreCategoryDetail, StoreListProduct, StoreSubCategoryDetail } from "@/features/stores/types";
import {
  GET_DEPARTMENT_CATEGORY_PRODUCTS_BY_SLUG,
  GET_DEPARTMENT_PRODUCTS_BY_SLUG,
  GET_PRODUCT_CATEGORY_PRODUCTS_BY_SLUG,
} from "@/graphql/marketplace/queries";
import {
  GET_SERVICE_CATEGORY_SERVICES_BY_SLUG,
  GET_SERVICE_SUB_CATEGORY_SERVICES_BY_SLUG,
} from "@/graphql/services/queries";
import {
  GET_STORE_CATEGORY_PRODUCTS_BY_SLUG,
  GET_STORE_SUB_CATEGORY_PRODUCTS_BY_SLUG,
} from "@/graphql/stores/queries";
import type { PageInfo } from "@/types/general";
import useApiLanguage from "./useApiLanguage";
import useListFilters from "./useListFilters";
import useStableQuery from "./useStableQuery";

/** What each kind of category is, and what it lists. */
interface Categories {
  department: { category: Department; item: Product };
  departmentCategory: { category: DepartmentCategory; item: Product };
  productCategory: { category: ProductCategory; item: Product };
  storeCategory: { category: StoreCategoryDetail; item: StoreListProduct };
  storeSubCategory: { category: StoreSubCategoryDetail; item: StoreListProduct };
  serviceCategory: { category: ServiceCategoryDetail; item: ServiceNode };
  serviceSubCategory: { category: ServiceSubCategoryDetail; item: ServiceNode };
}

type CategoryKind = keyof Categories;

interface Source {
  query: DocumentNode;
  root: string;
  items: "products" | "services";
}

const SOURCES: Record<CategoryKind, Source> = {
  department: {
    query: GET_DEPARTMENT_PRODUCTS_BY_SLUG,
    root: "getDepartmentProductsBySlug",
    items: "products",
  },
  departmentCategory: {
    query: GET_DEPARTMENT_CATEGORY_PRODUCTS_BY_SLUG,
    root: "getDepartmentCategoryProductsBySlug",
    items: "products",
  },
  productCategory: {
    query: GET_PRODUCT_CATEGORY_PRODUCTS_BY_SLUG,
    root: "getProductCategoryProductsBySlug",
    items: "products",
  },
  storeCategory: {
    query: GET_STORE_CATEGORY_PRODUCTS_BY_SLUG,
    root: "getStoreCategoryProductsBySlug",
    items: "products",
  },
  storeSubCategory: {
    query: GET_STORE_SUB_CATEGORY_PRODUCTS_BY_SLUG,
    root: "getStoreSubCategoryProductsBySlug",
    items: "products",
  },
  serviceCategory: {
    query: GET_SERVICE_CATEGORY_SERVICES_BY_SLUG,
    root: "getServiceCategoryServicesBySlug",
    items: "services",
  },
  serviceSubCategory: {
    query: GET_SERVICE_SUB_CATEGORY_SERVICES_BY_SLUG,
    root: "getServiceSubCategoryServicesBySlug",
    items: "services",
  },
};

type Payload<K extends CategoryKind> = { [key in K]?: Categories[K]["category"] | null } & {
  [key in Source["items"]]?: { nodes: Categories[K]["item"][]; pageInfo: PageInfo };
};

/** A category by its slug, with a page of what it lists. */
export default function useCategoryListing<K extends CategoryKind>(kind: K, slug = "") {
  const { query, root, items } = SOURCES[kind];
  const language = useApiLanguage();
  const { variables, ...list } = useListFilters();

  const { data, loading, error, refetch } = useStableQuery<Record<string, Payload<K> | null>>(query, {
    variables: { slug, language, ...variables, ...(items === "services" && { isActive: true }) },
    skip: !slug,
  });
  const payload = data?.[root];

  return {
    ...list,
    category: payload?.[kind] ?? null,
    items: payload?.[items]?.nodes ?? [],
    pageInfo: payload?.[items]?.pageInfo,
    loading,
    error,
    refetch,
  };
}
