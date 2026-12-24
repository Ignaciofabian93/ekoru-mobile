import type { ListingType } from "@/types/general";
import type { AnyListingForm } from "../types";
import productForm from "./productForm";
import serviceForm from "./serviceForm";
import storeProductForm from "./storeProductForm";

/** The form of each kind of listing. */
export const LISTING_FORMS: Record<ListingType, AnyListingForm> = {
  PRODUCT: productForm,
  STORE_PRODUCT: storeProductForm,
  SERVICE: serviceForm,
};
