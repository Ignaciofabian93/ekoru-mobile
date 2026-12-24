import type { ListingType } from "@/types/general";
import type { Href } from "expo-router";

type Id = string | number;

/** A category as its links carry it: the page shows the name while it loads. */
interface Place {
  slug: string;
  name: string;
}

const LISTING_PATH = {
  PRODUCT: "/product/[id]",
  STORE_PRODUCT: "/store-product/[id]",
  SERVICE: "/service/[id]",
} as const satisfies Record<ListingType, string>;

const listing = (type: ListingType, id: Id): Href => ({
  pathname: LISTING_PATH[type],
  params: { id: String(id) },
});

/** Pages that several screens link to. */
export const routes = {
  /** A listing from any of the catalogs. */
  listing,
  product: (id: Id) => listing("PRODUCT", id),
  storeProduct: (id: Id) => listing("STORE_PRODUCT", id),
  service: (id: Id) => listing("SERVICE", id),
  /** The form of a new listing. */
  publish: (type: ListingType): Href => ({ pathname: "/(publish)/create", params: { type } }),
  /** The form to change one of your own. */
  editListing: (type: ListingType, id: Id): Href => ({
    pathname: "/(publish)/edit",
    params: { type, id: String(id) },
  }),
  seller: (id: Id): Href => ({ pathname: "/seller/[id]", params: { id: String(id) } }),

  department: ({ slug, name }: Place): Href => ({
    pathname: "/(marketplace)/department",
    params: { slug, name },
  }),
  departmentCategory: ({ slug, name }: Place, department: Place): Href => ({
    pathname: "/(marketplace)/department-category",
    params: { slug, name, deptSlug: department.slug, deptName: department.name },
  }),
  productCategory: ({ slug, name }: Place, category: Place, department: Place): Href => ({
    pathname: "/(marketplace)/product-category",
    params: {
      slug,
      name,
      deptCatSlug: category.slug,
      deptCatName: category.name,
      deptSlug: department.slug,
      deptName: department.name,
    },
  }),

  storeCategory: ({ slug, name }: Place): Href => ({
    pathname: "/(stores)/store-category",
    params: { slug, name },
  }),
  storeSubcategory: ({ slug, name }: Place, category: Place): Href => ({
    pathname: "/(stores)/store-subcategory",
    params: { slug, name, catSlug: category.slug, catName: category.name },
  }),

  serviceCategory: ({ slug, name }: Place): Href => ({
    pathname: "/(services)/service-category",
    params: { slug, name },
  }),
  serviceSubcategory: ({ slug, name }: Place, category: Place): Href => ({
    pathname: "/(services)/service-subcategory",
    params: { slug, name, catSlug: category.slug, catName: category.name },
  }),

  communityCategory: ({ slug, name }: Place): Href => ({
    pathname: "/(community)/community-category",
    params: { slug, name },
  }),
  communitySubcategory: ({ slug, name }: Place, category: Place): Href => ({
    pathname: "/(community)/community-subcategory",
    params: { slug, name, catSlug: category.slug, catName: category.name },
  }),

  blogCategory: ({ slug, name }: Place): Href => ({
    pathname: "/(blog)/blog-category",
    params: { slug, name },
  }),
  blogPost: ({ slug, name }: Place): Href => ({ pathname: "/(blog)/blog-post", params: { slug, name } }),
};
