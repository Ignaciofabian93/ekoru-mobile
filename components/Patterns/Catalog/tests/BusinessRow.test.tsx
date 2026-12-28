import "@/i18n";
import { fireEvent, render, screen } from "@testing-library/react-native";
import BusinessRow from "../ui/BusinessRow";

const mockPush = jest.fn();
let mockState: object;

jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/hooks/useCategoryBusinesses", () => ({
  __esModule: true,
  default: () => ({ businesses: [], loading: false, refetch: jest.fn(), ...mockState }),
}));

const business = (id: string, businessName: string) => ({
  id,
  profile: { __typename: "BusinessProfile", businessName },
});

const show = (state: object) => {
  mockState = state;
  return render(<BusinessRow kind="stores" categoryId={11} title="Tiendas en Moda" />);
};

describe("BusinessRow", () => {
  it("opens the page of each business", async () => {
    await show({ businesses: [business("s1", "Pacto Pirata"), business("s2", "Verde Vivo")] });
    expect(screen.getAllByRole("link")).toHaveLength(2);

    await fireEvent.press(screen.getByText("Verde Vivo"));
    expect(mockPush).toHaveBeenCalledWith({ pathname: "/seller/[id]", params: { id: "s2" } });
  });

  it("takes no room in a category without businesses", async () => {
    await show({});
    expect(screen.toJSON()).toBeNull();
  });

  it("keeps its place while they load, or when they can't", async () => {
    await show({ loading: true });
    expect(screen.getByText("Tiendas en Moda")).toBeTruthy();

    await show({ error: new Error("fetch failed") });
    expect(screen.getByText("Tiendas en Moda")).toBeTruthy();
    expect(screen.getByRole("link")).toBeTruthy();
  });
});
