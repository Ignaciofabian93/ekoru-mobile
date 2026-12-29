import { act, renderHook } from "@testing-library/react-native";
import useListFilters, { LIST_SORTS } from "../useListFilters";

const list = async () => (await renderHook(() => useListFilters())).result;

describe("useListFilters", () => {
  it("lists the newest first, or in the order picked, from page 1", async () => {
    const result = await list();
    const asked = [];
    for (const sortBy of LIST_SORTS) {
      await act(() => result.current.setPage(3));
      await act(() => result.current.setFilters({ ...result.current.filters, sortBy }));
      const { page, sort } = result.current.variables;
      asked.push(`${sortBy}: page ${page} by ${sort.field} ${sort.order}`);
    }
    expect(asked).toEqual([
      "NEWEST: page 1 by createdAt desc",
      "NAME_ASC: page 1 by name asc",
      "NAME_DESC: page 1 by name desc",
      "PRICE_ASC: page 1 by price asc",
      "PRICE_DESC: page 1 by price desc",
    ]);

    await act(() => result.current.resetFilters());
    expect(result.current.variables.sort).toEqual({ field: "createdAt", order: "desc" });
  });

  it("doesn't take another order for a filter", async () => {
    const result = await list();
    await act(() => result.current.setFilters({ ...result.current.filters, sortBy: "NAME_ASC" }));
    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.variables.filter).toBeUndefined();

    await act(() =>
      result.current.setFilters({ ...result.current.filters, minPrice: "1000", hasOffer: true }),
    );
    expect(result.current.hasActiveFilters).toBe(true);
    expect(result.current.variables).toEqual({
      page: 1,
      pageSize: 12,
      filter: { minPrice: 1000, hasOffer: true },
      sort: { field: "name", order: "asc" },
    });
  });
});
