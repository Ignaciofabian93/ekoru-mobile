import { renderHook } from "@testing-library/react-native";
import useMarket from "../useMarket";

let mockExplored: string | undefined;
let mockOwn: string | undefined;

jest.mock("@/store/useExploreLocationStore", () => ({
  __esModule: true,
  default: (select: (state: unknown) => unknown) => select({ location: { countryCode: mockExplored } }),
}));
jest.mock("@/store/useAuthStore", () => ({ useSeller: () => ({ country: { code: mockOwn } }) }));

const marketFor = async (explored?: string, own?: string) => {
  mockExplored = explored;
  mockOwn = own;
  return (await renderHook(() => useMarket())).result.current;
};

describe("useMarket", () => {
  it("searches where they explore from, before the country of their account", async () => {
    expect(await marketFor("ar", "CL")).toBe("AR");
    expect(await marketFor(undefined, "CA")).toBe("CA");
  });

  it("falls back to Chile from a country without listings", async () => {
    expect(await marketFor("PE")).toBe("CL");
    expect(await marketFor()).toBe("CL");
  });
});
