import { ADD_STORE_PRODUCT, UPDATE_STORE_PRODUCT } from "@/graphql/stores/mutations";
import { GET_STORE_PRODUCT_TO_EDIT } from "@/graphql/stores/queries";
import type { DimensionUnit, ProductSize, WeightUnit } from "@/types/enums";
import { MAX_BUSINESS_PHOTOS, MIN_DESCRIPTION } from "../constants/form";
import type { SavedListing, StoreProductValues } from "../types";
import CategoryFields from "../ui/fields/CategoryFields";
import ExtrasStep from "../ui/steps/ExtrasStep";
import InventoryStep from "../ui/steps/InventoryStep";
import MaterialsStep from "../ui/steps/MaterialsStep";
import PhotosStep from "../ui/steps/PhotosStep";
import StoreDetailsStep from "../ui/steps/StoreDetailsStep";
import { isFilled, orNull, toList, toNumber, toPositive, toText } from "../utils/fields";
import { isFullComposition, NEW_MATERIAL } from "../utils/materials";
import defineForm from "./defineForm";

interface SavedStoreProduct extends SavedListing {
  description: string;
  brand: string | null;
  color: string | null;
  storeSubCategory: { id: number; storeCategoryId: number } | null;
  materials: { materialTypeId: number; percentage: number }[];
  recycledContent: number | null;
  price: number;
  stock: number;
  hasOffer: boolean;
  offerPrice: number | null;
  lowStockThreshold: number | null;
  weight: number | null;
  weightUnit: WeightUnit | null;
  size: ProductSize | null;
  length: number | null;
  width: number | null;
  height: number | null;
  dimensionUnit: DimensionUnit | null;
  warranty: boolean | null;
  warrantyDuration: number | null;
  features: string[] | null;
  tags: string[];
  sku: string | null;
  barcode: string | null;
}

/** What a store sells new. */
export default defineForm<StoreProductValues, SavedStoreProduct>({
  steps: [
    {
      key: "photos",
      fields: ["images"],
      component: (props) => <PhotosStep {...props} max={MAX_BUSINESS_PHOTOS} />,
    },
    { key: "details", fields: ["name", "description"], component: StoreDetailsStep },
    {
      key: "category",
      fields: ["subcategoryId"],
      component: (props) => (
        <CategoryFields
          {...props}
          kind="stores"
          levels={[
            { field: "categoryId", label: "category" },
            { field: "subcategoryId", label: "subcategory" },
          ]}
        />
      ),
    },
    { key: "materials", fields: ["materials"], component: MaterialsStep },
    { key: "inventory", fields: ["price", "stock", "offerPrice"], component: InventoryStep },
    { key: "extras", fields: [], component: ExtrasStep },
  ],
  initialValues: {
    images: [],
    name: "",
    description: "",
    brand: "",
    color: "",
    categoryId: null,
    subcategoryId: null,
    materials: [NEW_MATERIAL],
    recycledContent: "",
    price: "",
    stock: "",
    hasOffer: false,
    offerPrice: "",
    lowStockThreshold: "5",
    weight: "",
    weightUnit: "KG",
    size: "",
    length: "",
    width: "",
    height: "",
    dimensionUnit: "CM",
    warranty: false,
    warrantyDuration: "",
    features: "",
    tags: "",
    sku: "",
    barcode: "",
  },
  rules: {
    images: ({ images }) => images.length > 0,
    name: ({ name }) => isFilled(name),
    description: ({ description }) => description.trim().length >= MIN_DESCRIPTION,
    subcategoryId: ({ subcategoryId }) => subcategoryId !== null,
    materials: ({ materials }) => isFullComposition(materials),
    price: ({ price }) => Number(price) > 0,
    stock: ({ stock }) => stock !== "",
    offerPrice: ({ hasOffer, offerPrice, price }) =>
      !hasOffer || (Number(offerPrice) > 0 && Number(offerPrice) < Number(price)),
  },
  query: GET_STORE_PRODUCT_TO_EDIT,
  add: ADD_STORE_PRODUCT,
  update: UPDATE_STORE_PRODUCT,
  toValues: ({ storeSubCategory, materials, ...product }) => ({
    images: product.images,
    name: product.name,
    description: product.description,
    brand: toText(product.brand),
    color: toText(product.color),
    categoryId: storeSubCategory?.storeCategoryId ?? null,
    subcategoryId: storeSubCategory?.id ?? null,
    materials:
      materials.length > 0
        ? materials.map((row) => ({ ...row, percentage: toText(row.percentage) }))
        : [NEW_MATERIAL],
    recycledContent: toText(product.recycledContent),
    price: toText(product.price),
    stock: toText(product.stock),
    hasOffer: product.hasOffer,
    offerPrice: toText(product.offerPrice),
    lowStockThreshold: toText(product.lowStockThreshold),
    weight: toText(product.weight),
    weightUnit: product.weightUnit ?? "KG",
    size: product.size ?? "",
    length: toText(product.length),
    width: toText(product.width),
    height: toText(product.height),
    dimensionUnit: product.dimensionUnit ?? "CM",
    warranty: product.warranty ?? false,
    warrantyDuration: toText(product.warrantyDuration),
    features: (product.features ?? []).join("\n"),
    tags: product.tags.join(", "),
    sku: toText(product.sku),
    barcode: toText(product.barcode),
  }),
  toInput: (values, images) => ({
    name: values.name.trim(),
    description: values.description.trim(),
    brand: orNull(values.brand),
    color: orNull(values.color),
    subCategoryId: values.subcategoryId,
    materials: values.materials.map(({ materialTypeId, percentage }) => ({
      materialTypeId,
      percentage: Number(percentage),
    })),
    recycledContent: toNumber(values.recycledContent),
    price: Number(values.price),
    stock: Number(values.stock),
    hasOffer: values.hasOffer,
    offerPrice: values.hasOffer ? Number(values.offerPrice) : null,
    lowStockThreshold: toNumber(values.lowStockThreshold),
    weight: toPositive(values.weight),
    weightUnit: values.weightUnit,
    size: values.size || null,
    length: toPositive(values.length),
    width: toPositive(values.width),
    height: toPositive(values.height),
    dimensionUnit: values.dimensionUnit,
    warranty: values.warranty,
    warrantyDuration: values.warranty ? toNumber(values.warrantyDuration) : null,
    features: toList(values.features, "\n"),
    tags: toList(values.tags),
    sku: orNull(values.sku),
    barcode: orNull(values.barcode),
    images,
  }),
});
