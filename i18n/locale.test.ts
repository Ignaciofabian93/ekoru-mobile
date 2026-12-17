import { apiLanguage, negotiateLocale, resolveLocale } from "./locale";

describe("negotiateLocale", () => {
  it("uses a shipped locale exactly as the phone names it", () => {
    expect(negotiateLocale(["es-AR", "es"])).toBe("es-AR");
    expect(negotiateLocale(["pt-BR"])).toBe("pt-BR");
    expect(negotiateLocale(["en-CA"], "US")).toBe("en-CA");
  });

  it("matches regardless of case or separator", () => {
    expect(negotiateLocale(["es-ar"])).toBe("es-AR");
    expect(negotiateLocale(["fr_CA"])).toBe("fr-CA");
  });

  it("lets the phone's language win even where the country speaks another", () => {
    expect(negotiateLocale(["en-US", "es"], "CL")).toBe("en-US");
    expect(negotiateLocale(["fr-FR"], "US")).toBe("fr-CA");
  });

  it("takes the country's variant for a bare or unshipped one", () => {
    expect(negotiateLocale(["es"], "AR")).toBe("es-AR");
    expect(negotiateLocale(["es-MX"], "AR")).toBe("es-AR");
    expect(negotiateLocale(["es-419"], "AR")).toBe("es-AR");
    expect(negotiateLocale(["en-GB"], "CA")).toBe("en-CA");
  });

  it("falls back to the language's default variant", () => {
    expect(negotiateLocale(["es-MX"], "MX")).toBe("es-CL");
    expect(negotiateLocale(["en"], "CL")).toBe("en-US");
    expect(negotiateLocale(["pt-PT"])).toBe("pt-BR");
  });

  it("prefers a later, more specific tag of the same language", () => {
    expect(negotiateLocale(["es", "es-AR"])).toBe("es-AR");
    expect(negotiateLocale(["en", "es-AR"])).toBe("en-US");
  });

  it("falls back to the country's language, then the default, when none is shipped", () => {
    expect(negotiateLocale(["de-DE", "it", "en"])).toBe("en-US");
    expect(negotiateLocale(["de-DE"], "BR")).toBe("pt-BR");
    expect(negotiateLocale(["de-DE"], "DE")).toBe("es-CL");
    expect(negotiateLocale([])).toBe("es-CL");
  });
});

describe("resolveLocale", () => {
  it("maps a bare language onto its variant", () => {
    expect(resolveLocale("es")).toBe("es-CL");
    expect(resolveLocale("es", "AR")).toBe("es-AR");
    expect(resolveLocale("en", "CA")).toBe("en-CA");
    expect(resolveLocale("fr")).toBe("fr-CA");
  });

  it("returns null for languages it doesn't ship", () => {
    expect(resolveLocale("de")).toBeNull();
    expect(resolveLocale("")).toBeNull();
  });
});

describe("apiLanguage", () => {
  it("maps each locale to the API's language enum", () => {
    expect(apiLanguage("es-CL")).toBe("ES");
    expect(apiLanguage("es-AR")).toBe("ES");
    expect(apiLanguage("en-CA")).toBe("EN");
    expect(apiLanguage("fr-CA")).toBe("FR");
    expect(apiLanguage("pt-BR")).toBe("PT");
  });

  it("accepts bare codes, and defaults to the default locale's language", () => {
    expect(apiLanguage("fr")).toBe("FR");
    expect(apiLanguage(null)).toBe("ES");
    expect(apiLanguage("de-DE")).toBe("ES");
  });
});
