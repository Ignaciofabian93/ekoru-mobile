import { GET_SERVICE_PROVIDERS } from "@/graphql/services/queries";
import { GET_STORE_SELLERS } from "@/graphql/stores/queries";
import { renderHook } from "@testing-library/react-native";
import useCategoryBusinesses, { type BusinessKind } from "../useCategoryBusinesses";

const mockQuery = jest.fn();
jest.mock("../useStableQuery", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockQuery(...args),
}));

const show = async (kind: BusinessKind, categoryId?: number) =>
  (await renderHook(() => useCategoryBusinesses(kind, categoryId))).result.current;

it("waits for the category to be known", async () => {
  mockQuery.mockReturnValue({ loading: false });
  expect(await show("stores")).toMatchObject({ businesses: [], loading: true });
  expect(mockQuery.mock.lastCall?.[1].skip).toBe(true);
});

it("asks for the stores or the providers of the category, without the accounts that are gone", async () => {
  const seller = { id: "s1", profile: { __typename: "BusinessProfile", businessName: "Pacto Pirata" } };
  mockQuery.mockReturnValue({ data: { businesses: [{ seller }, { seller: null }] }, loading: false });

  expect(await show("stores", 11)).toMatchObject({ businesses: [seller], loading: false });
  expect(mockQuery.mock.lastCall).toEqual([
    GET_STORE_SELLERS,
    { variables: { categoryId: 11 }, skip: false },
  ]);

  await show("services", 3);
  expect(mockQuery.mock.lastCall?.[0]).toBe(GET_SERVICE_PROVIDERS);
});
