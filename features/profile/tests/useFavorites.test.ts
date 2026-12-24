import { GET_MY_FAVORITES } from "@/graphql/marketplace/queries";
import { GET_MY_FAVORITE_SERVICES } from "@/graphql/services/queries";
import { act, renderHook } from "@testing-library/react-native";
import useFavorites from "../hooks/useFavorites";

const mockQuery = jest.fn();
jest.mock("@/hooks/useStableQuery", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockQuery(...args),
}));

const products = (ids: number[], totalPages: number, loading = false) => ({
  data: { getMyFavorites: { nodes: ids.map((id) => ({ id })), pageInfo: { totalPages } } },
  loading,
});

const lastPage = () => mockQuery.mock.lastCall?.[1].variables.page;

it("opens each tab on its first page, without the cards of the one before", async () => {
  mockQuery.mockReturnValue(products([1], 3));
  const { result } = await renderHook(() => useFavorites());
  await act(() => result.current.setPage(3));
  expect(mockQuery.mock.lastCall?.[0]).toBe(GET_MY_FAVORITES);
  expect(lastPage()).toBe(3);

  // What `useStableQuery` keeps while the services load
  mockQuery.mockReturnValue(products([1], 3, true));
  await act(() => result.current.changeTab("services"));
  expect(mockQuery.mock.lastCall?.[0]).toBe(GET_MY_FAVORITE_SERVICES);
  expect(lastPage()).toBe(1);
  expect(result.current.products).toEqual([]);
  expect(result.current.pageInfo).toBeUndefined();
});

it("goes to the last page left when the one it shows runs out", async () => {
  mockQuery.mockReturnValue(products([13], 2));
  const { result, rerender } = await renderHook(() => useFavorites());
  await act(() => result.current.setPage(2));
  expect(lastPage()).toBe(2);

  mockQuery.mockReturnValue(products([], 1));
  await rerender({});
  expect(lastPage()).toBe(1);
});
