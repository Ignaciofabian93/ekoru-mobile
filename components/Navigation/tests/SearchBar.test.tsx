import { act, fireEvent, screen } from "@testing-library/react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { Keyboard, Text } from "react-native";
import SectionStack from "../SectionStack";

jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("@/components/Navigation/i18n", () => ({ NAMESPACE: "navigation" }));

const Results = () => <Text>{`results for ${useLocalSearchParams().q}`}</Text>;

/** The page of the stores, and a search from its header. */
const openStores = () =>
  renderRouter(
    {
      _layout: () => <Stack screenOptions={{ headerShown: false }} />,
      "(stores)/_layout": () => <SectionStack />,
      "(stores)/index": () => <Text>stores</Text>,
      "(search)/_layout": () => <SectionStack />,
      "(search)/index": Results,
    },
    { initialUrl: "/(stores)" },
  );

const field = () => screen.getByLabelText("a11y.searchLabel");

const search = async (term: string) => {
  await fireEvent.changeText(field(), term);
  await fireEvent(field(), "submitEditing");
};

describe("the search of the header", () => {
  it("opens the results, and goes on there as the only field", async () => {
    await openStores();
    await search("  bicicleta ");

    expect(screen.getByText("results for bicicleta")).toBeTruthy();
    expect(screen.getAllByLabelText("a11y.searchLabel")).toHaveLength(1);
    expect(field().props.value).toBe("bicicleta");
  });

  it("changes what the results are for in place: one step back leaves them", async () => {
    const dismiss = jest.spyOn(Keyboard, "dismiss");
    await openStores();
    await search("bicicleta");
    await search("casco");

    expect(screen.getByText("results for casco")).toBeTruthy();
    expect(field().props.value).toBe("casco");
    expect(dismiss).toHaveBeenCalled();

    await act(() => router.back());
    expect(screen.getByText("stores")).toBeTruthy();
    // It doesn't keep the last search.
    expect(field().props.value).toBe("");
  });

  it("does nothing without a term", async () => {
    await openStores();
    await search("   ");
    expect(screen.getByText("stores")).toBeTruthy();
    expect(screen.queryByText(/results for/)).toBeNull();
  });
});
