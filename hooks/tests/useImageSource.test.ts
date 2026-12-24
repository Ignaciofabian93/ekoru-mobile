jest.mock("@/config/endpoints", () => ({ IMAGES_PUBLIC_BASE_URL: "https://img.test" }));

import { act, renderHook } from "@testing-library/react-native";
import useImageSource from "../useImageSource";

describe("useImageSource", () => {
  it("turns a stored path into a URL and leaves full URLs alone", async () => {
    expect((await renderHook(() => useImageSource("logos/verde.webp"))).result.current.uri).toBe(
      "https://img.test/logos/verde.webp",
    );
    expect((await renderHook(() => useImageSource("https://cdn.test/cover.jpg"))).result.current.uri).toBe(
      "https://cdn.test/cover.jpg",
    );
    expect((await renderHook(() => useImageSource(null))).result.current.uri).toBeUndefined();
  });

  it("drops the URL once it fails to load, and tries again with another image", async () => {
    const { result, rerender } = await renderHook(({ path }: { path: string }) => useImageSource(path), {
      initialProps: { path: "logos/verde.webp" },
    });

    await act(() => result.current.onError());
    expect(result.current.uri).toBeUndefined();

    await rerender({ path: "logos/new.webp" });
    expect(result.current.uri).toBe("https://img.test/logos/new.webp");
  });
});
