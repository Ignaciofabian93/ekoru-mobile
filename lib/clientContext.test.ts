import type { ClientContext } from "./clientContext";

const mockStorage = new Map<string, unknown>();
jest.mock("@/lib/storage", () => ({
  storageGet: (key: string) => mockStorage.get(key) ?? null,
  storageSet: (key: string, value: unknown) => mockStorage.set(key, value),
}));
jest.mock("@/lib/locale", () => ({ appLanguage: "es" }));
jest.mock("@/lib/logger", () => ({ logger: { error: jest.fn(), warn: jest.fn(), info: jest.fn() } }));
jest.mock("@/config/environment", () => ({ ENVIRONMENT: "staging" }));
jest.mock("expo-application", () => ({ nativeApplicationVersion: "1.4.0", nativeBuildVersion: "57" }));

const IPHONE = { manufacturer: "Apple", modelName: "iPhone 15 Pro", modelId: "iPhone16,1", osVersion: "17.4" };
/** null: a build without the native module, where importing expo-device throws. */
let mockExpoDevice: Record<string, unknown> | null = IPHONE;
jest.mock("expo-device", () => {
  if (!mockExpoDevice) throw new Error("Cannot find native module 'ExpoDevice'");
  return mockExpoDevice;
});

let mockLocales = [
  { languageTag: "es-MX", languageCode: "es" },
  { languageTag: "en-US", languageCode: "en" },
];
jest.mock("expo-localization", () => ({
  getLocales: () => mockLocales,
  getCalendars: () => [{ timeZone: "America/Santiago" }],
}));

let mockLanguage = "es";
jest.mock("i18next", () => ({
  __esModule: true,
  default: {
    get language() {
      return mockLanguage;
    },
    get resolvedLanguage() {
      return mockLanguage;
    },
  },
}));

let mockToken: string | null = null;
let mockAuthBroken = false;
jest.mock("@/store/useAuthStore", () => ({
  __esModule: true,
  default: {
    getState: () => {
      if (mockAuthBroken) throw new Error("store broken");
      return { token: mockToken };
    },
  },
}));

let mockConfirmed: { isoCode: string } | null = null;
jest.mock("@/store/useLocationStore", () => ({
  __esModule: true,
  default: { getState: () => ({ confirmed: mockConfirmed }) },
}));

type Module = typeof import("./clientContext");

/**
 * A fresh copy of the module (its ids and session start over), and its AppState
 * listener. `resetModules`, not `isolateModules`: react-native's `AppState` is a
 * getter read when the listener is added, after an isolated block would have
 * ended, so the spy must sit in the registry that stays current.
 */
function load() {
  jest.resetModules();
  const { AppState } = require("react-native") as typeof import("react-native");
  const listen = jest.spyOn(AppState, "addEventListener");
  const module = require("./clientContext") as Module;
  // Its imports add their own (NativeWind's color scheme); the module adds its
  // one on the first request, after them.
  const ownListener = listen.mock.calls.length;
  const appState = (state: "active" | "background" | "inactive") => {
    const handler = listen.mock.calls[ownListener]?.[1] as ((s: string) => void) | undefined;
    if (!handler) throw new Error("no AppState listener was added");
    handler(state);
  };
  return { ...module, appState };
}

beforeEach(() => {
  mockStorage.clear();
  mockLocales = [
    { languageTag: "es-MX", languageCode: "es" },
    { languageTag: "en-US", languageCode: "en" },
  ];
  mockLanguage = "es";
  mockToken = null;
  mockAuthBroken = false;
  mockConfirmed = null;
  mockExpoDevice = IPHONE;
  jest.restoreAllMocks();
});

describe("buildAcceptLanguage", () => {
  it("puts the app's language first, in the phone's own variant of it", () => {
    const { buildAcceptLanguage } = load();
    expect(buildAcceptLanguage("es", mockLocales, "CL")).toBe("es-MX,es;q=0.9,en-US;q=0.8");
  });

  it("uses the confirmed country when the phone has no variant of the language", () => {
    const { buildAcceptLanguage } = load();
    expect(buildAcceptLanguage("fr", mockLocales, "CA")).toBe(
      "fr-CA,fr;q=0.9,es-MX;q=0.8,en-US;q=0.7",
    );
  });

  it("falls back to the bare language", () => {
    const { buildAcceptLanguage } = load();
    expect(buildAcceptLanguage("es", [], null)).toBe("es");
  });

  it("drops repeats and malformed tags, and keeps five", () => {
    const { buildAcceptLanguage } = load();
    const locales = ["en-US", "EN-us", "not a tag;", "de-DE", "it-IT", "pt-BR", "ja-JP"].map(
      (languageTag) => ({ languageTag, languageCode: languageTag.slice(0, 2).toLowerCase() }),
    );
    expect(buildAcceptLanguage("en", locales, null)).toBe(
      "en-US,en;q=0.9,de-DE;q=0.8,it-IT;q=0.7,pt-BR;q=0.6",
    );
  });
});

describe("toHeaders", () => {
  const context: ClientContext = {
    requestId: "request-1",
    installId: "install-1",
    sessionId: "session-1",
    auth: "guest",
    app: { name: "ekoru-mobile", version: "1.4.0", build: "57", environment: "production" },
    device: { platform: "android", osVersion: "14", model: "Google Pixel 8" },
    locale: { language: "es", acceptLanguage: "es-CL,es;q=0.9", timeZone: "America/Santiago" },
    country: "CL",
  };

  it("sends every field", () => {
    const { toHeaders } = load();
    expect(toHeaders(context)).toEqual({
      "Accept-Language": "es-CL,es;q=0.9",
      "X-Request-Id": "request-1",
      "X-Ekoru-Client": "ekoru-mobile",
      "X-Ekoru-App-Version": "1.4.0",
      "X-Ekoru-App-Build": "57",
      "X-Ekoru-Environment": "production",
      "X-Ekoru-Platform": "android",
      "X-Ekoru-OS-Version": "14",
      "X-Ekoru-Device-Model": "Google Pixel 8",
      "X-Ekoru-Timezone": "America/Santiago",
      "X-Ekoru-Country": "CL",
      "X-Ekoru-Auth": "guest",
      "X-Ekoru-Install-Id": "install-1",
      "X-Ekoru-Session-Id": "session-1",
    });
  });

  it("leaves out the install and session ids for anonymous calls, and nothing else", () => {
    const { toHeaders } = load();
    const anonymous = toHeaders(context, { anonymous: true });
    expect(anonymous["X-Ekoru-Install-Id"]).toBeUndefined();
    expect(anonymous["X-Ekoru-Session-Id"]).toBeUndefined();
    expect(Object.keys(anonymous)).toHaveLength(Object.keys(toHeaders(context)).length - 2);
  });

  it("strips what a header can't carry and skips empty values", () => {
    const { toHeaders } = load();
    const headers = toHeaders({
      ...context,
      app: { ...context.app, build: null },
      device: { ...context.device, model: "Moto g⁵ Plus\n" },
      country: null,
    });
    expect(headers["X-Ekoru-Device-Model"]).toBe("Moto g Plus");
    expect(headers).not.toHaveProperty("X-Ekoru-App-Build");
    expect(headers).not.toHaveProperty("X-Ekoru-Country");
  });
});

describe("getClientContext", () => {
  it("tells guests from signed-in sellers", () => {
    const { getClientContext } = load();
    expect(getClientContext().auth).toBe("guest");
    mockToken = "access";
    expect(getClientContext().auth).toBe("authenticated");
  });

  it("takes the country from the confirmed location only", () => {
    const { getClientContext } = load();
    expect(getClientContext().country).toBeNull();
    mockConfirmed = { isoCode: "cl" };
    expect(getClientContext().country).toBe("CL");
  });

  it("follows a language change in Settings", () => {
    const { getClientContext } = load();
    mockConfirmed = { isoCode: "CA" };
    mockLanguage = "fr";
    expect(getClientContext().locale).toEqual({
      language: "fr",
      acceptLanguage: "fr-CA,fr;q=0.9,es-MX;q=0.8,en-US;q=0.7",
      timeZone: "America/Santiago",
    });
  });

  it("reads the app version and build", () => {
    const { getClientContext } = load();
    expect(getClientContext().app).toEqual({
      name: "ekoru-mobile",
      version: "1.4.0",
      build: "57",
      environment: "staging",
    });
  });

  it("names the phone's model", () => {
    expect(load().getClientContext().device).toEqual({
      platform: "ios",
      osVersion: "17.4",
      model: "Apple iPhone 15 Pro",
    });
  });

  it("uses the model id for a phone too new to have a name", () => {
    mockExpoDevice = { ...IPHONE, modelName: null, modelId: "iPhone17,1" };
    expect(load().getClientContext().device.model).toBe("Apple iPhone17,1");
  });

  it("still sends what React Native knows in a build without expo-device", () => {
    mockExpoDevice = null;
    expect(load().getClientContext().device).toEqual(
      expect.objectContaining({ platform: "ios", model: "iPhone" }),
    );
  });

  it("gives each request its own id within one session", () => {
    const { getClientContext } = load();
    const first = getClientContext();
    const second = getClientContext();
    expect(first.requestId).not.toBe(second.requestId);
    expect(first.sessionId).toBe(second.sessionId);
    expect(first.installId).toBe(second.installId);
  });

  it("keeps the install id across launches, but not the session", () => {
    const before = load().getClientContext();
    const after = load().getClientContext();
    expect(after.installId).toBe(before.installId);
    expect(after.sessionId).not.toBe(before.sessionId);
  });

  it("starts a new session after 30 minutes away, not after a short trip", () => {
    const now = jest.spyOn(Date, "now").mockReturnValue(0);
    const { getClientContext, appState } = load();
    const first = getClientContext().sessionId;

    appState("inactive");
    now.mockReturnValue(29 * 60 * 1000);
    appState("background");
    appState("active");
    expect(getClientContext().sessionId).toBe(first);

    appState("background");
    now.mockReturnValue(60 * 60 * 1000);
    appState("active");
    expect(getClientContext().sessionId).not.toBe(first);
  });

  it("re-reads the phone's languages on return", () => {
    const { getClientContext, appState } = load();
    expect(getClientContext().locale.acceptLanguage).toBe("es-MX,es;q=0.9,en-US;q=0.8");

    mockLocales = [{ languageTag: "es-AR", languageCode: "es" }];
    appState("background");
    appState("active");
    expect(getClientContext().locale.acceptLanguage).toBe("es-AR,es;q=0.9");
  });
});

describe("clientContextHeaders", () => {
  it("costs the headers, not the request, when something breaks", () => {
    const { clientContextHeaders } = load();
    mockAuthBroken = true;
    expect(clientContextHeaders()).toEqual({});
  });
});
