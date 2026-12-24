import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { act, renderHook } from "@testing-library/react-native";
import useListingTypes from "../useListingTypes";

const typesFor = async (seller: object | null) => {
  await act(() => useAuthStore.setState({ seller: seller as Seller | null }));
  return (await renderHook(() => useListingTypes())).result.current;
};

const business = (businessType?: string) => ({
  sellerType: "STARTUP",
  profile: { __typename: "BusinessProfile", businessType },
});

describe("useListingTypes", () => {
  it("lets a person publish second-hand items only", async () => {
    expect(await typesFor({ sellerType: "PERSON", profile: { __typename: "PersonProfile" } })).toEqual([
      "PRODUCT",
    ]);
    expect(await typesFor(null)).toEqual(["PRODUCT"]);
  });

  it("lets a business publish what it registered for", async () => {
    expect(await typesFor(business("RETAIL"))).toEqual(["STORE_PRODUCT"]);
    expect(await typesFor(business("SERVICES"))).toEqual(["SERVICE"]);
    expect(await typesFor(business("MIXED"))).toEqual(["STORE_PRODUCT", "SERVICE"]);
  });

  it("offers both to a business whose type hasn't loaded", async () => {
    expect(await typesFor(business())).toEqual(["STORE_PRODUCT", "SERVICE"]);
  });
});
