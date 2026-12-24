import type {
  Badge,
  DimensionUnit,
  ProductCondition,
  ProductSize,
  ServicePricing,
  WeightUnit,
} from "@/types/enums";
import type { DocumentNode } from "graphql";
import type { ReactNode } from "react";

/** What every listing asks for. */
export interface ListingValues {
  images: string[];
  name: string;
  description: string;
}

/** A second-hand product. */
export interface ProductValues extends ListingValues {
  condition: ProductCondition | "";
  conditionDescription: string;
  brand: string;
  color: string;
  departmentId: number | null;
  departmentCategoryId: number | null;
  productCategoryId: number | null;
  price: string;
  isExchangeable: boolean;
  /** What they would swap it for, split by commas. */
  interests: string;
  badges: Badge[];
}

/** One material of a product and how much of it there is. */
export interface MaterialRow {
  materialTypeId: number | null;
  percentage: string;
}

export interface StoreProductValues extends ListingValues {
  brand: string;
  color: string;
  categoryId: number | null;
  subcategoryId: number | null;
  materials: MaterialRow[];
  recycledContent: string;
  price: string;
  stock: string;
  hasOffer: boolean;
  offerPrice: string;
  lowStockThreshold: string;
  weight: string;
  weightUnit: WeightUnit;
  size: ProductSize | "";
  length: string;
  width: string;
  height: string;
  dimensionUnit: DimensionUnit;
  warranty: boolean;
  /** In months. */
  warrantyDuration: string;
  /** One per line. */
  features: string;
  /** Split by commas. */
  tags: string;
  sku: string;
  barcode: string;
}

export interface ServiceValues extends ListingValues {
  categoryId: number | null;
  subcategoryId: number | null;
  /** Split by commas. */
  tags: string;
  pricingType: ServicePricing | "";
  price: string;
  priceRange: string;
  /** In minutes. */
  duration: string;
}

export type FormErrors<V> = Partial<Record<keyof V, string>>;

/** What every step of a form takes. */
export interface StepProps<V extends ListingValues> {
  values: V;
  errors: FormErrors<V>;
  set<K extends keyof V>(key: K, value: V[K]): void;
}

type StepKey = "photos" | "details" | "category" | "materials" | "pricing" | "inventory" | "tags" | "extras";

interface FormStep<V extends ListingValues> {
  key: StepKey;
  /** Those that have to be right to go on. */
  fields: (keyof V)[];
  component: (props: StepProps<V>) => ReactNode;
}

/** What every saved listing has. */
export interface SavedListing {
  id: number | string;
  sellerId: string;
  name: string;
  images: string[];
}

/** One kind of listing: what it asks for, step by step, and how it travels. */
export interface ListingForm<V extends ListingValues, L extends SavedListing> {
  steps: FormStep<V>[];
  initialValues: V;
  /** Whether each field is right; the rest are optional. */
  rules: { [K in keyof V]?: (values: V) => boolean };
  /** A saved one, aliased as `listing`, with all that can change. */
  query: DocumentNode;
  add: DocumentNode;
  update: DocumentNode;
  toValues: (listing: L) => V;
  /** `null` clears an optional field that was filled in. */
  toInput: (values: V, images: string[]) => Record<string, unknown>;
}

/** A form whose own fields nobody outside it needs to know. */
export type AnyListingForm = ListingForm<ListingValues, SavedListing>;
