// A tiny dictionary: `t` echoes keys it doesn't know, like i18next does.
const mockDictionary: Record<string, string> = {
  "meta.noBusinessName": "Tienda sin nombre",
  "businessTag.zeroWaste": "Cero residuos",
  published_one: "{{count}} publicación",
  published_other: "{{count}} publicaciones",
  "cta.store": "Explorar tienda",
  "cta.provider": "Ver proveedor",
  "badges.verified": "Verificado",
};

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { count: number }) => {
      const form = options ? `${key}_${options.count === 1 ? "one" : "other"}` : key;
      return (mockDictionary[form] ?? key).replace("{{count}}", String(options?.count));
    },
  }),
}));

jest.mock("@/i18n", () => ({ registerTranslations: jest.fn() }));

jest.mock("@/config/endpoints", () => ({ IMAGES_PUBLIC_BASE_URL: "https://img.test" }));

import type { Seller } from "@/types/user";
import { renderHook } from "@testing-library/react-native";
import useBusinessCard from "../hooks/useBusinessCard";

function businessSeller(profile: Record<string, unknown> = {}, seller: Partial<Seller> = {}): Seller {
  return {
    id: "s1",
    isVerified: true,
    county: { county: "Providencia" },
    profile: {
      __typename: "BusinessProfile",
      businessName: "  Verde Vivo  ",
      description: " Ropa reciclada. ",
      logo: "logos/verde.webp",
      coverImage: "https://cdn.test/cover.jpg",
      tags: ["zeroWaste"],
      ...profile,
    },
    ...seller,
  } as unknown as Seller;
}

describe("useBusinessCard", () => {
  it("reads and tidies the business profile", async () => {
    const { result } = await renderHook(() =>
      useBusinessCard({ cardType: "store", business: businessSeller() }),
    );

    expect(result.current).toMatchObject({
      name: "Verde Vivo",
      initials: "VV",
      description: "Ropa reciclada.",
      location: "Providencia",
      isVerified: true,
      tag: "Cero residuos",
      countLabel: null,
      ctaLabel: "Explorar tienda",
      verifiedLabel: "Verificado",
      cover: "https://cdn.test/cover.jpg",
      logo: "https://img.test/logos/verde.webp",
    });
  });

  it("falls back when the profile is missing fields", async () => {
    const { result } = await renderHook(() =>
      useBusinessCard({
        cardType: "provider",
        business: businessSeller(
          { businessName: "   ", description: undefined, logo: undefined, coverImage: undefined, tags: [] },
          { county: undefined, isVerified: false },
        ),
      }),
    );

    expect(result.current).toMatchObject({
      name: "Tienda sin nombre",
      initials: "TN",
      description: "",
      location: null,
      isVerified: false,
      tag: null,
      ctaLabel: "Ver proveedor",
      cover: undefined,
      logo: undefined,
    });
  });

  it("treats a person seller as a business with no profile data", async () => {
    const person = businessSeller({ __typename: "PersonProfile", firstName: "Ana" });
    const { result } = await renderHook(() => useBusinessCard({ cardType: "store", business: person }));

    expect(result.current.name).toBe("Tienda sin nombre");
    expect(result.current.tag).toBeNull();
  });

  it("hides a tag the dictionary doesn't know yet", async () => {
    const { result } = await renderHook(() =>
      useBusinessCard({ cardType: "store", business: businessSeller({ tags: ["brandNewTag"] }) }),
    );

    expect(result.current.tag).toBeNull();
  });

  it("counts what it has published, whatever its kind", async () => {
    const one = await renderHook(() =>
      useBusinessCard({ cardType: "store", business: businessSeller(), count: 1 }),
    );
    const many = await renderHook(() =>
      useBusinessCard({ cardType: "provider", business: businessSeller(), count: 12 }),
    );

    expect(one.result.current.countLabel).toBe("1 publicación");
    expect(many.result.current.countLabel).toBe("12 publicaciones");
  });
});
