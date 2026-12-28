import "@/i18n";
import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import ServicesScreen from "../screens/ServicesScreen";

const mockGoToTab = jest.fn();
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock("@/hooks/useAppRouter", () => ({ __esModule: true, default: () => ({ goToTab: mockGoToTab }) }));
jest.mock("@/components/Patterns/Catalog", () => ({ CategoryList: () => null }));

const showTo = async (seller: object | null) => {
  await act(() => useAuthStore.setState({ seller: seller as Seller | null }));
  await render(<ServicesScreen />);
};

const business = (businessType: string) => ({
  sellerType: "STARTUP",
  profile: { __typename: "BusinessProfile", businessType },
});

describe("ServicesScreen", () => {
  it.each([
    ["a visitor", null],
    ["a person", { sellerType: "PERSON", profile: { __typename: "PersonProfile" } }],
    ["a store", business("RETAIL")],
  ])("doesn't invite %s to publish a service", async (_, seller) => {
    await showTo(seller);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("takes a service provider to publish one", async () => {
    await showTo(business("SERVICES"));
    await fireEvent.press(screen.getByRole("link"));
    expect(mockGoToTab).toHaveBeenCalledWith("/(tabs)/publish");
  });
});
