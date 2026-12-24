import type { ListingType } from "@/types/general";
import { LISTING_FORMS } from "../forms";
import type { ListingValues, SavedListing } from "../types";

jest.mock("../i18n", () => ({ NAMESPACE: "publish" }));

const base = { id: 1, sellerId: "eco", name: "Botella", images: ["product/eco/1.webp"] };
const storeProduct = {
  ...base,
  description: "De acero reciclado",
  brand: null,
  color: "Verde",
  storeSubCategory: { id: 12, storeCategoryId: 4 },
  materials: [
    { materialTypeId: 5, percentage: 66.7 },
    { materialTypeId: 9, percentage: 33.3 },
  ],
  recycledContent: 80,
  price: 12000,
  stock: 0,
  hasOffer: true,
  offerPrice: 9900,
  lowStockThreshold: 3,
  weight: 0.4,
  weightUnit: "KG",
  size: null,
  length: null,
  width: null,
  height: 25,
  dimensionUnit: "CM",
  warranty: true,
  warrantyDuration: 12,
  features: ["Sin BPA", "Mantiene el frío"],
  tags: ["agua", "acero"],
  sku: null,
  barcode: "780123",
};
const service = {
  ...base,
  description: null,
  subcategoryId: 7,
  serviceCategory: { serviceCategoryId: 2 },
  tags: [],
  pricingType: "HOURLY",
  basePrice: 15000,
  priceRange: null,
  duration: 60,
};

/** The fields of a saved listing, with some changes, that aren't right. */
function wrongFields(type: ListingType, listing: SavedListing, changes: object = {}) {
  const { rules, toValues } = LISTING_FORMS[type];
  const values: ListingValues = { ...toValues(listing), ...changes };
  return Object.entries(rules).flatMap(([field, isRight]) => (isRight(values) ? [] : [field]));
}
const inputOf = (type: ListingType, listing: SavedListing, changes: object = {}) => {
  const { toInput, toValues } = LISTING_FORMS[type];
  return toInput({ ...toValues(listing), ...changes } as ListingValues, listing.images);
};

describe("a store product", () => {
  it("goes back as it came", () => {
    const { id, sellerId, storeSubCategory, ...fields } = storeProduct;
    expect(wrongFields("STORE_PRODUCT", storeProduct)).toEqual([]);
    expect(inputOf("STORE_PRODUCT", storeProduct)).toEqual({ ...fields, subCategoryId: 12 });
  });

  it("asks for a whole composition, a lower offer and the stock", () => {
    const changes = { materials: [{ materialTypeId: 5, percentage: "90" }], offerPrice: "12000", stock: "" };
    expect(wrongFields("STORE_PRODUCT", storeProduct, changes)).toEqual(["materials", "stock", "offerPrice"]);
    expect(
      wrongFields("STORE_PRODUCT", storeProduct, {
        materials: [{ materialTypeId: null, percentage: "100" }],
      }),
    ).toEqual(["materials"]);
  });

  it("clears what was switched off or emptied", () => {
    const changes = { hasOffer: false, warranty: false, color: " ", weight: "", features: "" };
    expect(wrongFields("STORE_PRODUCT", storeProduct, changes)).toEqual([]);
    expect(inputOf("STORE_PRODUCT", storeProduct, changes)).toMatchObject({
      offerPrice: null,
      warrantyDuration: null,
      color: null,
      weight: null,
      features: [],
    });
  });
});

describe("a service", () => {
  it("goes back as it came", () => {
    const { id, sellerId, serviceCategory, ...fields } = service;
    expect(wrongFields("SERVICE", service)).toEqual([]);
    expect(inputOf("SERVICE", service)).toEqual(fields);
  });

  it("needs a price unless each job is quoted", () => {
    expect(wrongFields("SERVICE", service, { price: "" })).toEqual(["price"]);
    const quoted = { price: "15000", pricingType: "QUOTATION" };
    expect(wrongFields("SERVICE", service, { ...quoted, price: "" })).toEqual([]);
    expect(inputOf("SERVICE", service, quoted)).toMatchObject({ basePrice: null });
  });
});

it.each(Object.values(LISTING_FORMS))("a new listing asks for something in its rules only", (form) => {
  const asked = form.steps.flatMap(({ fields }) => fields);
  expect(asked.toSorted()).toEqual(Object.keys(form.rules).toSorted());
});
