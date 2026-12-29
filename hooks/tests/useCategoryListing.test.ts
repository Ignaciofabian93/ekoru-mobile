import { act, renderHook } from "@testing-library/react-native";
import { print } from "graphql";
import useCategoryListing from "../useCategoryListing";

const mockQuery = jest.fn((..._args: unknown[]) => ({ loading: true }));
jest.mock("../useStableQuery", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockQuery(...args),
}));
jest.mock("../useApiLanguage", () => ({ __esModule: true, default: () => "ES" }));

// Apollo leaves out, without a word, what a query doesn't declare.
it.each([
  "department",
  "departmentCategory",
  "productCategory",
  "storeCategory",
  "storeSubCategory",
  "serviceCategory",
  "serviceSubCategory",
] as const)("lists a %s in the order picked", async (kind) => {
  const { result } = await renderHook(() => useCategoryListing(kind, "bicicletas"));
  await act(() => result.current.setFilters({ ...result.current.filters, sortBy: "PRICE_ASC" }));

  const [query, { variables }] = mockQuery.mock.lastCall as unknown as [
    Parameters<typeof print>[0],
    { variables: object },
  ];
  expect(variables).toMatchObject({ slug: "bicicletas", sort: { field: "price", order: "asc" } });
  expect(print(query)).toMatch(/\$sort: \w+SortInput[^]*sort: \$sort/);
});
