import * as Application from "expo-application";
import Constants from "expo-constants";
import type * as ExpoDevice from "expo-device";
import { getCalendars, getLocales, type Locale } from "expo-localization";
import i18next from "i18next";
import { AppState, type AppStateStatus, Platform } from "react-native";

import { ENVIRONMENT } from "@/config/environment";
import type { SupportedLanguage } from "@/constants/settings";
import { languageOf, resolveLocale } from "@/i18n/locale";
import { appLanguage } from "@/lib/locale";
import { logger } from "@/lib/logger";
import { storageGet, storageSet } from "@/lib/storage";
import useAuthStore from "@/store/useAuthStore";
import useExploreLocationStore from "@/store/useExploreLocationStore";

// Who is calling the gateway, on every request; docs/data-flow-diagram.md lists the headers.

const CLIENT_NAME = "ekoru-mobile";
const INSTALL_ID_KEY = "client_install_id";
/** Back after this long in the background, the app starts a new session. */
const SESSION_IDLE_MS = 30 * 60 * 1000;
/** Accept-Language entries: the app's language first, then a few of the phone's. */
const MAX_LANGUAGES = 5;
const MAX_HEADER_LENGTH = 128;
const LANGUAGE_TAG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{1,8})*$/;
/** Anything but printable ASCII: OkHttp refuses such a header and fails the request. */
const NOT_HEADER_SAFE = /[^\x20-\x7E]/g;

type AuthStatus = "guest" | "authenticated";

export type ClientContext = {
  /** New for every request; its retry after a token renewal keeps it. */
  requestId: string;
  /** Random, kept until the app is uninstalled, also after signing out. */
  installId: string;
  /** Random per session: a launch, or a return after 30 minutes away. */
  sessionId: string;
  auth: AuthStatus;
  app: {
    name: string;
    version: string;
    /** versionCode on Android, CFBundleVersion on iOS. */
    build: string | null;
    environment: string;
  };
  device: {
    platform: string;
    osVersion: string;
    /** "Google Pixel 8", "Apple iPhone 15 Pro". Only "iPhone"/"iPad" in a build without expo-device. */
    model: string | null;
  };
  locale: {
    /** The locale on screen, which Settings can change at any time. */
    language: SupportedLanguage;
    acceptLanguage: string;
    timeZone: string | null;
  };
  /** ISO 3166-1 alpha-2 of the place they explore from, if any. */
  country: string | null;
};

type ClientContextOptions = {
  /** Leaves out the install and session ids, for calls that identify no one. */
  anonymous?: boolean;
};

type DeviceLocale = Pick<Locale, "languageTag">;

/** A v4 UUID. Hermes has no `crypto`, and these ids are no secret. */
function randomId(): string {
  const webCrypto = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (typeof webCrypto?.randomUUID === "function") return webCrypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const nibble = (Math.random() * 16) | 0;
    return (char === "x" ? nibble : (nibble & 0x3) | 0x8).toString(16);
  });
}

let installId: string | null = null;

function getInstallId(): string {
  if (installId) return installId;
  const stored = storageGet<string>(INSTALL_ID_KEY);
  if (typeof stored === "string" && stored) {
    installId = stored;
  } else {
    installId = randomId();
    storageSet(INSTALL_ID_KEY, installId);
  }
  return installId;
}

let sessionId: string | null = null;
let awaySince: number | null = null;
let listening = false;
let regional: { locales: DeviceLocale[]; timeZone: string | null } | null = null;

function onAppStateChange(state: AppStateStatus): void {
  if (state === "active") {
    if (awaySince !== null && Date.now() - awaySince >= SESSION_IDLE_MS) {
      sessionId = randomId();
    }
    awaySince = null;
    // The phone's language or time zone may have changed meanwhile.
    regional = null;
    return;
  }
  // iOS passes through "inactive" on its way to "background": count from the first.
  awaySince ??= Date.now();
}

/** Starts with the first request: that is when a session begins. */
function getSessionId(): string {
  if (!listening) {
    listening = true;
    AppState.addEventListener("change", onAppStateChange);
  }
  sessionId ??= randomId();
  return sessionId;
}

function readRegional(): { locales: DeviceLocale[]; timeZone: string | null } {
  if (regional) return regional;
  try {
    regional = { locales: getLocales(), timeZone: getCalendars()[0]?.timeZone ?? null };
  } catch {
    regional = { locales: [], timeZone: null };
  }
  return regional;
}

let app: ClientContext["app"] | null = null;
let device: ClientContext["device"] | null = null;

function readApp(): ClientContext["app"] {
  return {
    name: CLIENT_NAME,
    version: Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? "unknown",
    build: Application.nativeBuildVersion ?? null,
    environment: ENVIRONMENT,
  };
}

/** "Google Pixel 8"; left alone when the model already names its maker ("OnePlus A6003"). */
function withMaker(maker: string | null, model: string): string {
  if (!maker || model.toLowerCase().startsWith(maker.toLowerCase())) return model;
  return `${maker} ${model}`;
}

/** Null in a build older than expo-device, where importing it throws. */
function loadExpoDevice(): typeof ExpoDevice | null {
  try {
    return require("expo-device") as typeof ExpoDevice;
  } catch {
    return null;
  }
}

/** What React Native knows without expo-device: no exact model on iOS. */
function readPlatformDevice(): ClientContext["device"] {
  if (Platform.OS === "android") {
    const { Manufacturer = "", Model = "", Release } = Platform.constants;
    return {
      platform: "android",
      osVersion: String(Release),
      model: Model ? withMaker(Manufacturer, Model) : null,
    };
  }
  if (Platform.OS === "ios") {
    return {
      platform: "ios",
      osVersion: String(Platform.Version),
      model: Platform.isPad ? "iPad" : "iPhone",
    };
  }
  return { platform: Platform.OS, osVersion: String(Platform.Version ?? ""), model: null };
}

function readDevice(): ClientContext["device"] {
  const fallback = readPlatformDevice();
  const expoDevice = loadExpoDevice();
  if (!expoDevice) return fallback;
  // A model too new for expo-device's list has no name, but still its id ("iPhone17,1").
  const model = expoDevice.modelName ?? (typeof expoDevice.modelId === "string" ? expoDevice.modelId : null);
  return {
    platform: fallback.platform,
    osVersion: expoDevice.osVersion ?? fallback.osVersion,
    model: model ? withMaker(expoDevice.manufacturer, model) : fallback.model,
  };
}

function currentLanguage(): SupportedLanguage {
  return resolveLocale(i18next.resolvedLanguage ?? i18next.language ?? "") ?? appLanguage;
}

function detectedCountry(): string | null {
  const iso = useExploreLocationStore.getState().location?.countryCode?.toUpperCase();
  return iso && /^[A-Z]{2}$/.test(iso) ? iso : null;
}

/** The locale on screen, its language, then the phone's own ones, by falling weight. */
export function buildAcceptLanguage(
  language: SupportedLanguage,
  deviceLocales: readonly DeviceLocale[],
): string {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const tag of [language, languageOf(language), ...deviceLocales.map((l) => l.languageTag)]) {
    if (!LANGUAGE_TAG.test(tag) || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    tags.push(tag);
  }

  return tags
    .slice(0, MAX_LANGUAGES)
    .map((tag, index) => (index === 0 ? tag : `${tag};q=${((10 - index) / 10).toFixed(1)}`))
    .join(",");
}

/** A snapshot for one request. Each call gets a new `requestId`. */
export function getClientContext(): ClientContext {
  const { locales, timeZone } = readRegional();
  const language = currentLanguage();
  const country = detectedCountry();
  app ??= readApp();
  device ??= readDevice();

  return {
    requestId: randomId(),
    installId: getInstallId(),
    sessionId: getSessionId(),
    auth: useAuthStore.getState().token ? "authenticated" : "guest",
    app,
    device,
    locale: { language, acceptLanguage: buildAcceptLanguage(language, locales), timeZone },
    country,
  };
}

/** The context as request headers. Empty values are left out. */
export function toHeaders(
  context: ClientContext,
  { anonymous = false }: ClientContextOptions = {},
): Record<string, string> {
  const values: Record<string, string | null> = {
    "Accept-Language": context.locale.acceptLanguage,
    "X-Request-Id": context.requestId,
    "X-Ekoru-Client": context.app.name,
    "X-Ekoru-App-Version": context.app.version,
    "X-Ekoru-App-Build": context.app.build,
    "X-Ekoru-Environment": context.app.environment,
    "X-Ekoru-Platform": context.device.platform,
    "X-Ekoru-OS-Version": context.device.osVersion,
    "X-Ekoru-Device-Model": context.device.model,
    "X-Ekoru-Timezone": context.locale.timeZone,
    "X-Ekoru-Country": context.country,
    "X-Ekoru-Auth": context.auth,
    "X-Ekoru-Install-Id": anonymous ? null : context.installId,
    "X-Ekoru-Session-Id": anonymous ? null : context.sessionId,
  };

  const headers: Record<string, string> = {};
  for (const [name, value] of Object.entries(values)) {
    const clean = value?.replace(NOT_HEADER_SAFE, "").trim().slice(0, MAX_HEADER_LENGTH);
    if (clean) headers[name] = clean;
  }
  return headers;
}

/** The headers for one request. Never throws: the request goes without them instead. */
export function clientContextHeaders(options?: ClientContextOptions): Record<string, string> {
  try {
    return toHeaders(getClientContext(), options);
  } catch (error) {
    logger.error("clientContext", error);
    return {};
  }
}
