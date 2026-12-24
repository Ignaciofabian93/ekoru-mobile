import { ApolloClient, ApolloLink, InMemoryCache, Observable, type FetchResult } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { SELLER_HEADER_FRAGMENT } from "@/graphql/users/fragments";
import useSellerStorefront from "../hooks/useSellerStorefront";

const seller = {
  __typename: "Seller",
  id: "s1",
  sellerType: "COMPANY",
  isVerified: true,
  profile: { __typename: "BusinessProfile", id: "b1", businessName: "Verde Tienda" },
};

const empty = { nodes: [] };

/** Without `data`, the API never answers. */
function renderStorefront(data?: Record<string, unknown>, cache = new InMemoryCache()) {
  // Answers each query with its own root field.
  const link = new ApolloLink(
    ({ operationName }) =>
      new Observable<FetchResult>((observer) => {
        if (!data) return;
        const root = operationName === "GetSellerStorefront" ? "getProductsBySeller" : operationName!;
        const field = root.charAt(0).toLowerCase() + root.slice(1);
        observer.next({ data: { [field]: data[field] ?? (field === "getSeller" ? null : empty) } });
        observer.complete();
      }),
  );
  const client = new ApolloClient({ cache, link });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ApolloProvider client={client}>{children}</ApolloProvider>
  );
  return renderHook(() => useSellerStorefront("s1"), { wrapper });
}

beforeEach(() => {
  // The answers only carry the fields the hook reads.
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

describe("useSellerStorefront", () => {
  it("lists what a store sells, in how many categories, and who it is", async () => {
    const product = {
      __typename: "StoreProduct",
      storeSubCategory: { __typename: "StoreSubCategory", id: 1 },
    };
    const { result } = await renderStorefront({
      getSeller: seller,
      getStoreProductsBySeller: {
        nodes: [
          { ...product, id: "7" },
          { ...product, id: "8" },
        ],
      },
      getServicesBySeller: {
        nodes: [
          { __typename: "Service", id: "3", serviceCategory: { __typename: "ServiceSubCategory", id: 1 } },
        ],
      },
    });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.storeProducts).toHaveLength(2);
    expect(result.current.services).toHaveLength(1);
    expect(result.current.categoryCount).toBe(2);
    expect(result.current.products).toHaveLength(0);
    expect(result.current.seller).toMatchObject({ id: "s1", profile: { businessName: "Verde Tienda" } });
  });

  it("shows the seller of the card that led here before the API answers", async () => {
    const cache = new InMemoryCache();
    cache.writeFragment({ fragment: SELLER_HEADER_FRAGMENT, data: seller });
    const { result } = await renderStorefront(undefined, cache);

    expect(result.current.loading).toBe(true);
    expect(result.current.seller).toMatchObject({ profile: { __typename: "BusinessProfile" } });
  });

  it("has no seller when nothing tells who it is", async () => {
    const { result } = await renderStorefront({});

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.seller).toBeNull();
  });
});
