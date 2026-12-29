import "@/i18n";
import ServicePartnersScreen from "@/features/services/screens/ServicePartnersScreen";
import StorePartnersScreen from "@/features/stores/screens/StorePartnersScreen";
import { fireEvent, render, screen } from "@testing-library/react-native";

const mockPush = jest.fn();
let mockNodes: object[] = [];
const mockQuery = jest.fn((..._args: unknown[]) => ({
  data: {
    getSellers: {
      nodes: mockNodes,
      pageInfo: { currentPage: 1, totalPages: 1, totalCount: mockNodes.length },
    },
  },
  loading: false,
}));

jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock("@/hooks/useStableQuery", () => ({
  __esModule: true,
  default: (...args: unknown[]) => mockQuery(...args),
}));

const business = (id: string, businessName: string, description?: string) => ({
  id,
  county: { county: "Ñuñoa" },
  profile: { __typename: "BusinessProfile", businessName, description },
});

describe("the partners of a section", () => {
  it.each([
    ["stores", StorePartnersScreen, "RETAIL"],
    ["services", ServicePartnersScreen, "SERVICES"],
  ])("asks only for those with %s", async (_, Screen, businessType) => {
    mockNodes = [];
    await render(<Screen />);
    expect(mockQuery.mock.lastCall?.[1]).toMatchObject({ variables: { businessType, page: 1 } });
  });

  it("says who they are and what they do, and opens the page of each one", async () => {
    mockNodes = [business("s1", "Verde Vivo", "Ropa con telas recuperadas."), business("s2", "Taller Raíz")];
    await render(<StorePartnersScreen />);
    expect(screen.getByText("Ropa con telas recuperadas.")).toBeTruthy();

    await fireEvent.press(screen.getByText("Taller Raíz"));
    expect(mockPush).toHaveBeenCalledWith({ pathname: "/seller/[id]", params: { id: "s2" } });
  });
});
