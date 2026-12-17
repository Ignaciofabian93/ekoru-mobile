import { SUPPORTED_LANGUAGES } from "@/constants/settings";

import i18n, { registerTranslations } from "./index";

jest.mock("@/lib/locale", () => ({ appLanguage: "es-CL" }));

describe("i18n", () => {
  it("starts in the app's locale and switches between variants of one language", async () => {
    expect(i18n.t("tabs.cart")).toBe("Carro");
    await i18n.changeLanguage("es-AR");
    expect(i18n.t("tabs.cart")).toBe("Carrito");
    expect(i18n.resolvedLanguage).toBe("es-AR");
  });

  it("registers a feature's translations for every locale, plurals included", async () => {
    registerTranslations("orders", {
      "es-CL": { item_one: "{{count}} artículo", item_other: "{{count}} artículos" },
      "es-AR": { item_one: "{{count}} artículo", item_other: "{{count}} artículos" },
      "en-US": { item_one: "{{count}} item", item_other: "{{count}} items" },
      "en-CA": { item_one: "{{count}} item", item_other: "{{count}} items" },
      "fr-CA": { item_one: "{{count}} article", item_other: "{{count}} articles" },
      "pt-BR": { item_one: "{{count}} artigo", item_other: "{{count}} artigos" },
    });
    for (const locale of SUPPORTED_LANGUAGES) {
      expect(i18n.hasResourceBundle(locale, "orders")).toBe(true);
    }
    await i18n.changeLanguage("pt-BR");
    expect(i18n.t("item", { ns: "orders", count: 1 })).toBe("1 artigo");
    expect(i18n.t("item", { ns: "orders", count: 3 })).toBe("3 artigos");
  });
});
