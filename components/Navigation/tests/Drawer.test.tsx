import useAuthStore from "@/store/useAuthStore";
import type { Seller } from "@/types/user";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import Drawer from "../Drawer/Drawer";

const mockNavigate = jest.fn();

jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("@/components/Navigation/i18n", () => ({ NAMESPACE: "navigation" }));
jest.mock("../Drawer/i18n", () => ({ NAMESPACE: "drawer" }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock("@/context/DrawerContext", () => ({ useDrawer: () => ({ isOpen: true, closeDrawer: jest.fn() }) }));
jest.mock("@/hooks/useAppRouter", () => ({
  __esModule: true,
  default: () => ({ navigate: mockNavigate }),
}));
jest.mock("@/hooks/useCatalog", () => ({ __esModule: true, default: () => ({ categories: [] }) }));
jest.mock("../Drawer/hooks/useAccountItems", () => ({ __esModule: true, default: () => [] }));

type Host = ReturnType<typeof screen.getByText>;

/** Whether it moves with the list. */
const isInScroll = (node: Host | null): boolean =>
  node !== null && (node.type === "RCTScrollView" || isInScroll(node.parent));

describe("the side menu", () => {
  it.each([
    ["a visitor", null, "logIn"],
    ["someone signed in", { sellerType: "PERSON", profile: { __typename: "PersonProfile" } }, "logOut"],
  ])("keeps its button in sight for %s, out of the list that scrolls", async (_, seller, label) => {
    await act(() => useAuthStore.setState({ seller: seller as Seller | null }));
    await render(<Drawer />);
    expect(isInScroll(screen.getByRole("button", { name: label }))).toBe(false);
    expect(isInScroll(screen.getByText("contact"))).toBe(true);
  });

  it.each([
    ["stores", "/(stores)/store-partners"],
    ["services", "/(services)/service-partners"],
  ])("leads to the businesses with %s from its categories", async (section, page) => {
    await render(<Drawer />);
    await fireEvent.press(screen.getByRole("button", { name: section }));
    await fireEvent.press(screen.getByText(`partners.${section}`));
    expect(mockNavigate).toHaveBeenCalledWith(page, expect.any(Function));
  });
});
