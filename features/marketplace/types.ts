import type { ProductCondition } from "@/types/enums";
import type { NamedSlug } from "@/types/general";
import type { SellerLike } from "@/types/user";

export interface MaterialBreakdown {
  materialType: string;
  materialTypeLabel?: string;
  quantity?: number;
  unit?: string;
}

export interface EnvironmentalImpact {
  totalCo2SavingsKG: number;
  totalWaterSavingsLT: number;
  materialBreakdown: MaterialBreakdown[];
}

/** What a product's card shows. */
export interface Product {
  id: string;
  name: string;
  price: number;
  condition: ProductCondition;
  images?: string[];
  isExchangeable?: boolean;
  isLiked?: boolean;
  environmentalImpact?: EnvironmentalImpact;
  seller?: SellerLike;
}

export interface ProductCategory {
  translation: NamedSlug;
}

export interface DepartmentCategory extends ProductCategory {
  productCategory: ProductCategory[];
}

export interface Department extends ProductCategory {
  departmentCategory: ProductCategory[];
}

/** The whole tree, as `getMarketplaceCatalog` returns it. */
export interface CatalogDepartment extends NamedSlug {
  categories: (NamedSlug & { productCategories: NamedSlug[] })[];
}
