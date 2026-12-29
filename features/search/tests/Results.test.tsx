import { fireEvent, render, screen } from "@testing-library/react-native";
import Results from "../ui/Results";

const mockQuery = jest.fn();
const mockTrack = jest.fn();
const mockPush = jest.fn();

jest.mock("@/hooks/useStableQuery", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockQuery(...args),
}));
jest.mock("@/hooks/useMarket", () => ({ __esModule: true, default: () => "CL" }));
jest.mock("@/hooks/useToggleFavorite", () => ({ __esModule: true, default: () => jest.fn() }));
jest.mock("@/features/tracking/track", () => ({ trackSearchClick: (input: object) => mockTrack(input) }));
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const hits = [
  { id: 5, type: "PRODUCT", product: null },
  { id: 4, type: "PRODUCT", product: { id: "4", name: "Bicicleta de paseo", price: 90000 } },
  { id: 4, type: "STORE_PRODUCT", storeProduct: { id: "4", name: "Casco de corcho", price: 25000 } },
  { id: 4, type: "SERVICE", service: { id: "4", name: "Taller de bicicletas", basePrice: 15000 } },
];

const answer = (items: object[]) => ({
  data: {
    search: {
      searchId: 7,
      items,
      facets: { types: [], categories: [] },
      pageInfo: { currentPage: 1, pageSize: 12, totalPages: 1, totalItems: items.length },
    },
  },
  loading: false,
});

beforeEach(() => jest.clearAllMocks());

it("opens each listing in its own catalog, and counts the tap with its place in the search", async () => {
  mockQuery.mockReturnValue(answer(hits));
  await render(<Results term="bici" />);

  await fireEvent.press(screen.getByText("Taller de bicicletas"));
  expect(mockTrack).toHaveBeenCalledWith({ searchId: 7, itemType: "SERVICE", itemId: 4, position: 4 });
  expect(mockPush).toHaveBeenCalledWith({ pathname: "/service/[id]", params: { id: "4" } });

  await fireEvent.press(screen.getByText("Casco de corcho"));
  expect(mockTrack).toHaveBeenCalledWith({ searchId: 7, itemType: "STORE_PRODUCT", itemId: 4, position: 3 });
  expect(mockPush).toHaveBeenCalledWith({ pathname: "/store-product/[id]", params: { id: "4" } });
});

it("orders them from the filters", async () => {
  mockQuery.mockReturnValue(answer(hits));
  await render(<Results term="bici" />);
  // Its texts depend on the language the tests run in, but for A–Z.
  await fireEvent.press(screen.getByRole("button", { name: /^(Filtros|Filters)$/ }));
  expect(screen.getAllByRole("radio")).toHaveLength(6);

  await fireEvent.press(screen.getByRole("radio", { name: "A–Z" }));
  await fireEvent.press(screen.getByRole("button", { name: /^(Aplicar filtros|Apply filters)$/ }));
  expect(mockQuery.mock.lastCall?.[1].variables.input).toMatchObject({ query: "bici", sortBy: "NAME_ASC" });
});
