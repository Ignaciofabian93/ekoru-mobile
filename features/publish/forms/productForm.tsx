import { ADD_PRODUCT, UPDATE_PRODUCT } from "@/graphql/marketplace/mutations";
import { GET_PRODUCT_TO_EDIT } from "@/graphql/marketplace/queries";
import type { Badge, ProductCondition } from "@/types/enums";
import { MIN_DESCRIPTION } from "../constants/form";
import type { ProductValues, SavedListing } from "../types";
import CategoryFields from "../ui/fields/CategoryFields";
import PhotosStep from "../ui/steps/PhotosStep";
import PricingStep from "../ui/steps/PricingStep";
import ProductDetailsStep from "../ui/steps/ProductDetailsStep";
import TagsStep from "../ui/steps/TagsStep";
import { isFilled, orNull, toList, toText } from "../utils/fields";
import defineForm from "./defineForm";

interface SavedProduct extends SavedListing {
  description: string;
  brand: string;
  color: string | null;
  price: number;
  condition: ProductCondition;
  conditionDescription: string | null;
  isExchangeable: boolean;
  badges: Badge[];
  interests: string[];
  productCategoryId: number;
  productCategory: { departmentCategory: { id: number; departmentId: number } | null } | null;
}

/** What people sell or swap second-hand. */
export default defineForm<ProductValues, SavedProduct>({
  steps: [
    { key: "photos", fields: ["images"], component: PhotosStep },
    {
      key: "details",
      fields: ["name", "description", "brand", "condition"],
      component: ProductDetailsStep,
    },
    {
      key: "category",
      fields: ["productCategoryId"],
      component: (props) => (
        <CategoryFields
          {...props}
          kind="marketplace"
          levels={[
            { field: "departmentId", label: "department" },
            { field: "departmentCategoryId", label: "category" },
            { field: "productCategoryId", label: "productCategory" },
          ]}
        />
      ),
    },
    { key: "pricing", fields: ["price"], component: PricingStep },
    { key: "tags", fields: [], component: TagsStep },
  ],
  initialValues: {
    images: [],
    name: "",
    description: "",
    condition: "",
    conditionDescription: "",
    brand: "",
    color: "",
    departmentId: null,
    departmentCategoryId: null,
    productCategoryId: null,
    price: "",
    isExchangeable: false,
    interests: "",
    badges: [],
  },
  rules: {
    images: ({ images }) => images.length > 0,
    name: ({ name }) => isFilled(name),
    description: ({ description }) => description.trim().length >= MIN_DESCRIPTION,
    brand: ({ brand }) => isFilled(brand),
    condition: ({ condition }) => condition !== "",
    productCategoryId: ({ productCategoryId }) => productCategoryId !== null,
    price: ({ price }) => Number(price) > 0,
  },
  query: GET_PRODUCT_TO_EDIT,
  add: ADD_PRODUCT,
  update: UPDATE_PRODUCT,
  toValues: ({ productCategory, interests, ...product }) => ({
    images: product.images,
    name: product.name,
    description: product.description,
    condition: product.condition,
    conditionDescription: toText(product.conditionDescription),
    brand: product.brand,
    color: toText(product.color),
    departmentId: productCategory?.departmentCategory?.departmentId ?? null,
    departmentCategoryId: productCategory?.departmentCategory?.id ?? null,
    productCategoryId: product.productCategoryId,
    price: toText(product.price),
    isExchangeable: product.isExchangeable,
    interests: interests.join(", "),
    badges: product.badges,
  }),
  toInput: (values, images) => ({
    name: values.name.trim(),
    description: values.description.trim(),
    color: orNull(values.color),
    brand: values.brand.trim(),
    price: Number(values.price),
    condition: values.condition,
    conditionDescription: orNull(values.conditionDescription),
    productCategoryId: values.productCategoryId,
    isExchangeable: values.isExchangeable,
    interests: values.isExchangeable ? toList(values.interests) : [],
    badges: values.badges,
    images,
  }),
});
