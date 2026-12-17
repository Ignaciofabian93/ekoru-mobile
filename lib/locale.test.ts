const mockStorage = new Map<string, unknown>();
jest.mock("@/lib/storage", () => ({
  storageGet: (key: string) => mockStorage.get(key) ?? null,
  storageSet: (key: string, value: unknown) => mockStorage.set(key, value),
}));

let mockLocales: { languageTag: string; regionCode: string | null }[] = [];
jest.mock("expo-localization", () => ({ getLocales: () => mockLocales }));

/** The locale a launch settles on, and what it leaves stored. */
function launch(languageTag: string, regionCode: string | null, stored?: string) {
  mockStorage.clear();
  if (stored) mockStorage.set("app_language", stored);
  mockLocales = [{ languageTag, regionCode }];
  jest.resetModules();
  const { appLanguage } = require("./locale") as typeof import("./locale");
  return { appLanguage, stored: mockStorage.get("app_language") };
}

describe("appLanguage", () => {
  it("follows the phone on a first launch, and remembers it", () => {
    expect(launch("es-AR", "AR")).toEqual({ appLanguage: "es-AR", stored: "es-AR" });
    expect(launch("en-US", "CA")).toEqual({ appLanguage: "en-US", stored: "en-US" });
    expect(launch("es-MX", "MX")).toEqual({ appLanguage: "es-CL", stored: "es-CL" });
  });

  it("keeps a locale picked in Settings over the phone's", () => {
    expect(launch("en-US", "US", "fr-CA")).toEqual({ appLanguage: "fr-CA", stored: "fr-CA" });
  });

  it("upgrades the bare language older versions stored", () => {
    expect(launch("es-CL", "CL", "es")).toEqual({ appLanguage: "es-CL", stored: "es-CL" });
    expect(launch("es-AR", "AR", "es")).toEqual({ appLanguage: "es-AR", stored: "es-AR" });
    // Picked English on a Chilean phone: still English.
    expect(launch("es-CL", "CL", "en")).toEqual({ appLanguage: "en-US", stored: "en-US" });
  });

  it("ignores a stored value it can't use", () => {
    expect(launch("pt-BR", "BR", "xx")).toEqual({ appLanguage: "pt-BR", stored: "pt-BR" });
  });
});
