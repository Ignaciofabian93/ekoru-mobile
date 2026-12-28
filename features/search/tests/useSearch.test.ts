import { act, renderHook } from "@testing-library/react-native";
import useSearch from "../hooks/useSearch";

const mockQuery = jest.fn();
jest.mock("@/hooks/useStableQuery", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockQuery(...args),
}));
jest.mock("@/hooks/useApiLanguage", () => ({ __esModule: true, default: () => "ES" }));
jest.mock("@/hooks/useMarket", () => ({ __esModule: true, default: () => "CL" }));

const product = (id: number) => ({ id, type: "PRODUCT", product: { id } });
const service = (id: number) => ({ id, type: "SERVICE", service: { id } });
const gone = (id: number) => ({ id, type: "PRODUCT", product: null });

const count = (names: string[]) => names.map((name) => ({ name, count: 1 }));
const facetsOf = (types: string[], categories: string[]) => ({
  types: count(types),
  categories: count(categories),
});
const ALL = facetsOf(["PRODUCT", "STORE_PRODUCT", "SERVICE"], ["Bicicletas", "Talleres"]);

const answer = (items: object[], { page = 1, totalPages = 1, total = items.length, facets = ALL } = {}) => ({
  data: {
    search: {
      searchId: 7,
      items,
      facets,
      pageInfo: { currentPage: page, pageSize: 12, totalPages, totalItems: total },
    },
  },
  loading: false,
});

const lastInput = () => mockQuery.mock.lastCall?.[1].variables.input;

const search = async (first: object = answer([product(1), service(1)])) => {
  mockQuery.mockReturnValue(first);
  const { result } = await renderHook(() => useSearch("bici"));
  return result;
};

describe("useSearch", () => {
  it("asks only for the filters in use, and starts over with any change but the page", async () => {
    const result = await search();
    const plain = { query: "bici", type: "ALL", sortBy: "RELEVANCE", page: 1, pageSize: 12 };
    expect(lastInput()).toEqual(plain);
    expect(result.current.hasActiveFilters).toBe(false);

    await act(() => result.current.setPage(2));
    expect(lastInput()).toEqual({ ...plain, page: 2 });

    const { filters } = result.current;
    await act(() =>
      result.current.setFilters({
        ...filters,
        sortBy: "PRICE_ASC",
        minPrice: "1000",
        categories: ["Talleres"],
      }),
    );
    const narrow = { sortBy: "PRICE_ASC", minPrice: 1000, categories: ["Talleres"] };
    expect(lastInput()).toEqual({ ...plain, ...narrow });
    expect(result.current.hasActiveFilters).toBe(true);

    await act(() => result.current.setPage(2));
    await act(() => result.current.setType("SERVICES"));
    expect(lastInput()).toEqual({ ...plain, ...narrow, type: "SERVICES" });

    await act(() => result.current.resetFilters());
    expect(lastInput()).toEqual({ ...plain, type: "SERVICES" });
  });

  it("doesn't take another order for a filter", async () => {
    const result = await search();
    await act(() => result.current.setFilters({ ...result.current.filters, sortBy: "RATING" }));
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it("leaves out the listings that are gone, and doesn't count them", async () => {
    const { hits, pageInfo } = (await search(answer([gone(9), product(1), service(1)]))).current;
    expect(hits.map(({ type, id }) => `${type} ${id}`)).toEqual(["PRODUCT 1", "SERVICE 1"]);
    expect(pageInfo?.totalCount).toBe(2);
    // Each keeps the place the search gave it.
    expect(hits.map(({ position }) => position)).toEqual([2, 3]);
  });

  it("goes on counting from the pages before", async () => {
    const second = answer([gone(9), product(1)], { page: 2, totalPages: 3, total: 30 });
    const { hits, pageInfo } = (await search(second)).current;
    expect(hits.map(({ position }) => position)).toEqual([14]);
    expect(pageInfo?.totalCount).toBe(30);
  });

  it("keeps offering what there was to pick while the results are filtered", async () => {
    const result = await search();
    expect(result.current.isMixed).toBe(true);
    expect(result.current.categories).toEqual(["Bicicletas", "Talleres"]);

    mockQuery.mockReturnValue(answer([product(1)], { facets: facetsOf(["PRODUCT"], ["Bicicletas"]) }));
    await act(() => result.current.setFilters({ ...result.current.filters, categories: ["Bicicletas"] }));
    expect(result.current.isMixed).toBe(true);
    expect(result.current.categories).toEqual(["Bicicletas", "Talleres"]);
  });

  it("offers the categories of the type they look in, and those already picked", async () => {
    const result = await search();
    const services = answer([service(1)], { facets: facetsOf(["SERVICE"], ["Talleres"]) });

    // Until it answers, the ones on screen are still of everything
    mockQuery.mockReturnValue({ ...answer([product(1), service(1)]), loading: true, isPrevious: true });
    await act(() => result.current.setType("SERVICES"));
    expect(result.current.categories).toEqual(["Bicicletas", "Talleres"]);

    mockQuery.mockReturnValue(services);
    await act(() => result.current.setPage(1));
    await act(() => result.current.setType("SERVICES"));
    expect(result.current.categories).toEqual(["Talleres"]);
    expect(result.current.isMixed).toBe(true);

    await act(() => result.current.setFilters({ ...result.current.filters, categories: ["Bicicletas"] }));
    expect(result.current.categories).toEqual(["Talleres", "Bicicletas"]);
  });

  it("has the tabs at once for a search it remembers, while it asks again", async () => {
    const remembered = { ...answer([product(1), service(1)]), loading: true, isPrevious: false };
    expect((await search(remembered)).current.isMixed).toBe(true);
  });

  it("needs no tabs when it all is of one type", async () => {
    const goods = facetsOf(["PRODUCT", "STORE_PRODUCT"], ["Bicicletas"]);
    expect((await search(answer([product(1)], { facets: goods }))).current.isMixed).toBe(false);
    const services = facetsOf(["SERVICE"], ["Talleres"]);
    expect((await search(answer([service(1)], { facets: services }))).current.isMixed).toBe(false);
  });
});
