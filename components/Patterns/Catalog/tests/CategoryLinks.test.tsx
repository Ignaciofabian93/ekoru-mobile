import "@/i18n";
import { routes } from "@/utils/routes";
import { fireEvent, render, screen } from "@testing-library/react-native";
import CategoryLinks from "../ui/CategoryLinks";

const mockPush = jest.fn();

jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const NAMES = [
  "Poleras",
  "Zapatos",
  "Abrigos",
  "Gorros",
  "Bufandas",
  "Carteras",
  "Pantalón",
  "Aros",
  "Botas",
];
const links = NAMES.map((name) => ({ name, href: routes.department({ slug: name.toLowerCase(), name }) }));
const hrefOf = (name: string) => links.find((link) => link.name === name)?.href;

/** Its text depends on the language the tests run in; its number doesn't. */
const seeAll = () => screen.getByRole("button", { name: /^9 / });
const row = (name: string) => screen.queryByRole("button", { name });

beforeEach(() => mockPush.mockClear());

describe("CategoryLinks", () => {
  it("is only a line when they are few", async () => {
    await render(<CategoryLinks links={links.slice(1)} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);

    await fireEvent.press(screen.getByRole("link", { name: "Zapatos" }));
    expect(mockPush).toHaveBeenCalledWith(hrefOf("Zapatos"));
  });

  it("finds one of many in the sheet, without its accents, and closes on the way out", async () => {
    await render(<CategoryLinks links={links} />);
    await fireEvent.press(seeAll());
    expect(NAMES.filter(row)).toEqual(NAMES);

    await fireEvent.changeText(screen.getByDisplayValue(""), "pantalon");
    expect(NAMES.filter(row)).toEqual(["Pantalón"]);

    await fireEvent.press(row("Pantalón")!);
    expect(mockPush).toHaveBeenCalledWith(hrefOf("Pantalón"));
    expect(NAMES.filter(row)).toEqual([]);
  });

  it("opens again with all of them", async () => {
    await render(<CategoryLinks links={links} />);
    await fireEvent.press(seeAll());
    await fireEvent.changeText(screen.getByDisplayValue(""), "sombrero");
    expect(NAMES.filter(row)).toEqual([]);

    await fireEvent.press(screen.getAllByRole("button", { name: /^(Cerrar|Close)$/ })[0]);
    await fireEvent.press(seeAll());
    expect(NAMES.filter(row)).toEqual(NAMES);
  });

  it("takes no room without any", async () => {
    await render(<CategoryLinks />);
    expect(screen.toJSON()).toBeNull();
  });
});
