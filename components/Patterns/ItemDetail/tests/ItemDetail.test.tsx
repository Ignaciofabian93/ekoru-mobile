import "@/i18n";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet, type ViewStyle } from "react-native";
import { ItemGallery, SellerCard } from "..";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));

const PHOTOS = ["product/ana/1.webp", "product/ana/2.webp", "product/ana/3.webp"];

type Host = ReturnType<typeof screen.getByText>;

/** Where each photo is, from the first to the last; they are drawn the other way round. */
const photos = () =>
  screen.container
    .queryAll(({ type }) => type === "Image")
    .reverse()
    .map(({ parent }) => {
      const { value } = parent?.props.jestAnimatedStyle as { value: ViewStyle };
      return Object.assign({}, ...(value.transform as object[])) as { translateX: number; scale: number };
    });

const scrollOf = (node: Host): Host =>
  node.type === "RCTScrollView" || !node.parent ? node : scrollOf(node.parent);

/** Gives the width of a photo. */
async function swipeTo(photo: number): Promise<number> {
  const page = screen.getByLabelText("Photo 1 of 3");
  const { width } = StyleSheet.flatten(page.props.style) as { width: number };
  await fireEvent.scroll(scrollOf(page), {
    nativeEvent: { contentOffset: { x: width * (photo - 1), y: 0 } },
  });
  await act(() => jest.advanceTimersByTime(50));
  return width;
}

const ON_SHOW = { translateX: expect.closeTo(0), scale: 1 };

describe("the photos of an item", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("throws the photo on show out of sight and brings up the next one", async () => {
    await render(<ItemGallery paths={PHOTOS} />);
    expect(photos()[0]).toMatchObject(ON_SHOW);
    expect(photos()[1].scale).toBeLessThan(1);

    const width = await swipeTo(2);
    const [first, second, third] = photos();
    expect(first.translateX).toBeLessThan(-width);
    expect(second).toMatchObject(ON_SHOW);
    expect(third.scale).toBeLessThan(1);
  });

  it("starts again from the first one when its owner takes some away", async () => {
    const { rerender } = await render(<ItemGallery paths={PHOTOS} />);
    await swipeTo(3);
    await rerender(<ItemGallery paths={PHOTOS.slice(0, 1)} />);
    expect(photos()).toEqual([expect.objectContaining(ON_SHOW)]);
  });

  it.each([
    ["a single photo", PHOTOS.slice(0, 1)],
    ["none", []],
  ])("has nothing to swipe with %s", async (_, paths) => {
    await render(<ItemGallery paths={paths} />);
    expect(screen.queryByLabelText(/^Photo/)).toBeNull();
    expect(screen.container.queryAll(({ type }) => type === "RCTScrollView")).toHaveLength(0);
  });
});

it("leads from an item to its seller's page", async () => {
  const profile = { __typename: "PersonProfile" as const, firstName: "Ana" };
  await render(<SellerCard title="About the seller" seller={{ id: "ana-1", profile }} />);
  await fireEvent.press(screen.getByRole("button", { name: "View profile" }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: "/seller/[id]", params: { id: "ana-1" } });
});
