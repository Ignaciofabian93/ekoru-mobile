import * as Application from "expo-application";
import Constants from "expo-constants";
import type * as ExpoDevice from "expo-device";
import { getCalendars, getLocales, type Locale } from "expo-localization";
import i18next from "i18next";
import { AppState, type AppStateStatus, Platform } from "react-native";

import { ENVIRONMENT } from "@/config/environment";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/constants/settings";
import { appLanguage } from "@/lib/locale";
import { logger } from "@/lib/logger";
import { storageGet, storageSet } from "@/lib/storage";
import useAuthStore from "@/store/useAuthStore";
import useLocationStore from "@/store/useLocationStore";

/**
 * Who is calling the gateway: sent with every REST and GraphQL request, for
 * guests and signed-in sellers alike, so the gateway's logs and metrics can
 * tell builds, phones, languages and sessions apart. Built fresh for each
 * request from what the app already holds; nothing here waits or prompts.
 *
 * | Header               | Example                            |
 * | -------------------- | ---------------------------------- |
 * | Accept-Language      | es-CL,es;q=0.9,en-US;q=0.8         |
 * | X-Request-Id         | UUID, new for every request        |
 * | X-Ekoru-Client       | ekoru-mobile                       |
 * | X-Ekoru-App-Version  | 1.0.0                              |
 * | X-Ekoru-App-Build    | 42                                 |
 * | X-Ekoru-Environment  | production                         |
 * | X-Ekoru-Platform     | android                            |
 * | X-Ekoru-OS-Version   | 14                                 |
 * | X-Ekoru-Device-Model | Google Pixel 8                     |
 * | X-Ekoru-Timezone     | America/Santiago                   |
 * | X-Ekoru-Country      | CL, from the confirmed location    |
 * | X-Ekoru-Auth         | guest, authenticated               |
 * | X-Ekoru-Install-Id   | UUID, kept until uninstall         |
 * | X-Ekoru-Session-Id   | UUID, per launch or 30 min away    |
 *
 * Left out on purpose:
 * - Coordinates and the comuna. The country is enough for metrics, and headers
 *   end up in access logs.
 * - Seller id and email. The gateway reads who is signed in from the token,
 *   which can't be forged; a header can.
 * - The phone's name ("Ana's iPhone"), which is personal.
 * - User-Agent stays the platform's own: the login-alert email shows it and
 *   parses it (ekoru-users `parseUserAgent`).
 *
 * All of it is client-supplied: the gateway may log and count it, never
 * authorize on it.
 */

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

export type AuthStatus = "guest" | "authenticated";

export type ClientContext = {
  /**
   * One per request, for matching a client report to the gateway's log line.
   * A retry after a token renewal keeps it, so the 401 and its retry read as one.
   */
  requestId: string;
  /**
   * Random, made on first use and kept until the app is uninstalled. It
   * survives sign-out, so a guest's visit and the sign-up that follows line up.
   */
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
    /** The language on screen, which Settings can change at any time. */
    language: SupportedLanguage;
    acceptLanguage: string;
    timeZone: string | null;
  };
  /** ISO 3166-1 alpha-2 of the location the user confirmed, if any. */
  country: string | null;
};

export type ClientContextOptions = {
  /**
   * Leaves out the install and session ids, for calls that promise not to
   * identify anyone (features/tracking/track.ts).
   */
  anonymous?: boolean;
};

type DeviceLocale = Pick<Locale, "languageTag" | "languageCode">;

// ─── Ids ──────────────────────────────────────────────────────────────────────

/**
 * A v4 UUID. Hermes has no `crypto`, so Math.random stands in: these ids
 * correlate log lines and are no secret.
 */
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

// ─── Session and what can change while the app is away ───────────────────────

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

// ─── What doesn't change while the app runs ───────────────────────────────────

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

/**
 * expo-device, or null in a build made before it was added (an old dev
 * client): its native module is missing there and importing it throws, which
 * would take every request down with it. Loaded once, with the device.
 */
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
  const model =
    expoDevice.modelName ?? (typeof expoDevice.modelId === "string" ? expoDevice.modelId : null);
  return {
    platform: fallback.platform,
    osVersion: expoDevice.osVersion ?? fallback.osVersion,
    model: model ? withMaker(expoDevice.manufacturer, model) : fallback.model,
  };
}

// ─── Per request ──────────────────────────────────────────────────────────────

function isSupported(code: string): code is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(code);
}

function currentLanguage(): SupportedLanguage {
  const code = (i18next.resolvedLanguage ?? i18next.language ?? "").split("-")[0];
  return isSupported(code) ? code : appLanguage;
}

function confirmedCountry(): string | null {
  const iso = useLocationStore.getState().confirmed?.isoCode?.toUpperCase();
  return iso && /^[A-Z]{2}$/.test(iso) ? iso : null;
}

/**
 * The app's language first, in the phone's own variant of it (es-MX), else as
 * spoken where the user said they are (es-CL), else bare; then the bare
 * language, then the phone's other languages, by falling weight.
 */
export function buildAcceptLanguage(
  language: string,
  deviceLocales: readonly DeviceLocale[],
  country: string | null,
): string {
  const regionalTag =
    deviceLocales.find((locale) => locale.languageCode === language)?.languageTag ??
    (country ? `${language}-${country}` : null);

  const seen = new Set<string>();
  const tags: string[] = [];
  for (const tag of [regionalTag, language, ...deviceLocales.map((locale) => locale.languageTag)]) {
    if (!tag || !LANGUAGE_TAG.test(tag) || seen.has(tag.toLowerCase())) continue;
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
  const country = confirmedCountry();
  app ??= readApp();
  device ??= readDevice();

  return {
    requestId: randomId(),
    installId: getInstallId(),
    sessionId: getSessionId(),
    auth: useAuthStore.getState().token ? "authenticated" : "guest",
    app,
    device,
    locale: { language, acceptLanguage: buildAcceptLanguage(language, locales, country), timeZone },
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

/**
 * The headers for one gateway request. Never throws: if something here
 * breaks, the request goes without them rather than failing.
 */
export function clientContextHeaders(options?: ClientContextOptions): Record<string, string> {
  try {
    return toHeaders(getClientContext(), options);
  } catch (error) {
    logger.error("clientContext", error);
    return {};
  }
}
