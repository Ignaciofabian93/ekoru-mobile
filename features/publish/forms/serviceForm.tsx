import { ADD_SERVICE, UPDATE_SERVICE } from "@/graphql/services/mutations";
import { GET_SERVICE_TO_EDIT } from "@/graphql/services/queries";
import type { ServicePricing } from "@/types/enums";
import { MAX_BUSINESS_PHOTOS } from "../constants/form";
import type { SavedListing, ServiceValues } from "../types";
import CategoryFields from "../ui/fields/CategoryFields";
import PhotosStep from "../ui/steps/PhotosStep";
import ServiceDetailsStep from "../ui/steps/ServiceDetailsStep";
import ServicePricingStep from "../ui/steps/ServicePricingStep";
import { isFilled, orNull, toList, toPositive, toText } from "../utils/fields";
import defineForm from "./defineForm";

interface SavedService extends SavedListing {
  description: string | null;
  subcategoryId: number;
  serviceCategory: { serviceCategoryId: number } | null;
  tags: string[];
  pricingType: ServicePricing;
  basePrice: number | null;
  priceRange: string | null;
  duration: number | null;
}

/** What a business does for its clients; only the photos and the description can wait. */
export default defineForm<ServiceValues, SavedService>({
  steps: [
    { key: "details", fields: ["name"], component: ServiceDetailsStep },
    {
      key: "category",
      fields: ["subcategoryId"],
      component: (props) => (
        <CategoryFields
          {...props}
          kind="services"
          levels={[
            { field: "categoryId", label: "category" },
            { field: "subcategoryId", label: "subcategory" },
          ]}
        />
      ),
    },
    { key: "pricing", fields: ["pricingType", "price"], component: ServicePricingStep },
    { key: "photos", fields: [], component: (props) => <PhotosStep {...props} max={MAX_BUSINESS_PHOTOS} /> },
  ],
  initialValues: {
    images: [],
    name: "",
    description: "",
    categoryId: null,
    subcategoryId: null,
    tags: "",
    pricingType: "",
    price: "",
    priceRange: "",
    duration: "",
  },
  rules: {
    name: ({ name }) => isFilled(name),
    subcategoryId: ({ subcategoryId }) => subcategoryId !== null,
    pricingType: ({ pricingType }) => pricingType !== "",
    price: ({ pricingType, price }) => pricingType === "QUOTATION" || Number(price) > 0,
  },
  query: GET_SERVICE_TO_EDIT,
  add: ADD_SERVICE,
  update: UPDATE_SERVICE,
  toValues: (service) => ({
    images: service.images,
    name: service.name,
    description: toText(service.description),
    categoryId: service.serviceCategory?.serviceCategoryId ?? null,
    subcategoryId: service.subcategoryId,
    tags: service.tags.join(", "),
    pricingType: service.pricingType,
    price: toText(service.basePrice),
    priceRange: toText(service.priceRange),
    duration: toText(service.duration),
  }),
  toInput: (values, images) => ({
    name: values.name.trim(),
    description: orNull(values.description),
    subcategoryId: values.subcategoryId,
    tags: toList(values.tags),
    pricingType: values.pricingType,
    basePrice: values.pricingType === "QUOTATION" ? null : Number(values.price),
    priceRange: orNull(values.priceRange),
    duration: toPositive(values.duration),
    images,
  }),
});
