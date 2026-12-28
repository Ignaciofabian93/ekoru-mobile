import GradientHeader from "@/components/Patterns/GradientHeader/GradientHeader";
import PageHero from "@/components/Patterns/PageHero/PageHero";
import { ProfileCover } from "@/components/Patterns/ProfileHeader";
import "@/i18n";
import { render, renderHook, screen } from "@testing-library/react-native";
import { Leaf } from "lucide-react-native";
import { StyleSheet } from "react-native";
import { COVER_ASPECT, useCoverSize, useHeroSize } from "../hero";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

type Tree = ReturnType<typeof screen.toJSON>;

/** The size of the outermost box that sets one. */
const frameSize = (node: Tree | string): unknown => {
  if (!node || typeof node === "string") return undefined;
  const { width, height, minHeight } = StyleSheet.flatten(node.props.style) ?? {};
  if (width) return { width, height: height ?? minHeight };
  return node.children?.map((child) => frameSize(child as Tree)).find(Boolean);
};

const getSize = async (useSize: typeof useHeroSize) => (await renderHook(() => useSize())).result.current;

describe("what a page opens with", () => {
  it.each([
    ["the wallpaper", <PageHero key="hero" title="Tiendas" />, useHeroSize],
    ["the cover of a page", <GradientHeader key="page" icon={Leaf} title="Configuración" />, useCoverSize],
    ["the cover of a profile", <ProfileCover key="profile" seller={null} />, useCoverSize],
  ])("fills its frame: %s", async (_, element, useSize) => {
    const size = await getSize(useSize);
    await render(element);
    expect(frameSize(screen.toJSON())).toEqual(size);
  });

  it("gives the covers the width of the carousel and a bit less height", async () => {
    const carousel = await getSize(useHeroSize);
    const cover = await getSize(useCoverSize);
    expect(cover.width).toBe(carousel.width);
    expect(cover.height).toBeLessThan(carousel.height);
    expect(cover.height).toBeGreaterThan(carousel.height * 0.7);
  });

  it("is headed by the name of the page", async () => {
    await render(<GradientHeader icon={Leaf} title="Configuración" subtitle="Tus datos" />);
    expect(screen.getByRole("header")).toHaveTextContent("Configuración");
  });

  it("shows nearly all of a photo cropped for it", async () => {
    const { width, height } = await getSize(useCoverSize);
    const [across, down] = COVER_ASPECT;
    expect(across / down / (width / height)).toBeGreaterThan(0.9);
    expect(across / down / (width / height)).toBeLessThan(1.1);
  });
});
