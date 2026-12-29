import type { ListFilters } from "@/hooks/useListFilters";
import i18n from "@/i18n";
import { fireEvent, render, screen } from "@testing-library/react-native";
import Filters from "../ui/Filters";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const filters: ListFilters = {
  sortBy: "NEWEST",
  search: "",
  minPrice: "1000",
  maxPrice: "",
  condition: "",
  isExchangeable: false,
  hasOffer: false,
};
const list = { filters, hasActiveFilters: true, setFilters: jest.fn(), resetFilters: jest.fn() };

const press = (role: "button" | "radio", name: string) => fireEvent.press(screen.getByRole(role, { name }));
const picked = () => screen.getAllByRole("radio", { checked: true });

beforeAll(async () => {
  await i18n.changeLanguage("es-CL");
});

describe("Filters", () => {
  it("orders the list once applied, and keeps the filters it had", async () => {
    await render(<Filters list={list} fields={["search", "price", "offer"]} />);
    await press("button", "Filtros");
    expect(screen.getByPlaceholderText("Buscar productos...")).toBeTruthy();
    expect(screen.getByDisplayValue("1000")).toBeTruthy();
    expect(screen.getByRole("switch")).toBeTruthy();
    expect(picked()).toEqual([screen.getByRole("radio", { name: "Más recientes" })]);

    for (const name of ["A–Z", "Z–A", "Precio: mayor a menor", "Precio: menor a mayor"]) {
      await press("radio", name);
      expect(picked()).toEqual([screen.getByRole("radio", { name })]);
    }
    expect(list.setFilters).not.toHaveBeenCalled();

    await press("button", "Aplicar filtros");
    expect(list.setFilters).toHaveBeenCalledWith({ ...filters, sortBy: "PRICE_ASC" });
  });

  it("has only the order for a list without filters", async () => {
    await render(<Filters list={list} />);
    await press("button", "Filtros");
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.queryByPlaceholderText("Buscar productos...")).toBeNull();
    expect(screen.queryByDisplayValue("1000")).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
