# EAS Build & Development Builds

This document explains how the EKORU mobile app is configured, built, and run across different environments using Expo and EAS (Expo Application Services).

---

## App Configuration

**File:** `app.json`

The root configuration for the Expo app:

| Field | Value | Notes |
|---|---|---|
| `name` | `EKORU` | Display name on the device |
| `slug` | `EKORU` | Unique identifier on Expo's servers |
| `version` | `1.0.0` | App version shown in stores |
| `scheme` | `ekoru` | Deep link scheme (`ekoru://`) |
| `orientation` | `portrait` | Locked to portrait mode |
| `userInterfaceStyle` | `light` | The app has one theme |

### Platform-specific settings

**iOS:**
- Supports tablet layouts

**Android:**
- Adaptive icon with foreground image and white background
- Edge-to-edge display, as Expo always has it
- Predictive back gesture disabled

**Web:**
- Metro bundler
- Static output mode
- Same favicon as app icon

### Expo Plugins

| Plugin | For |
|---|---|
| `expo-router` | File-based navigation |
| `expo-splash-screen` | The logo while the app starts |
| `expo-dev-client` | Development builds, without the floating button that covered the app's menu |
| `expo-localization` | Device locale detection |
| `expo-secure-store` | Encrypted on-device storage, and the text of the Face ID permission |
| `expo-location`, `expo-image-picker` | The texts of the location, photo and camera permissions |
| `@maplibre/maplibre-react-native/app.plugin.js` | The map of recycling points. Named by its file because the Expo extension for VS Code does not find it otherwise |
| `@react-native-community/datetimepicker` | Native date picker |
| `./plugins/withShortBuildPaths` | Building Android on Windows, where long paths stop it |
| `@sentry/react-native/expo` | Error reports with readable stack traces, on Android also for the native code that release builds rename |

The permission texts in `app.json` are in English. iOS shows the ones in `i18n/native/` on phones in Spanish, French or Portuguese; Android writes its own. The app asks for the location only while in use, and never for the microphone.

`expo-local-authentication` needs no entry: Expo applies its own.

**Any change here, the permission texts included, needs a new native build.** An update of the JavaScript doesn't carry it.

### Experimental Features

```json
"experiments": {
  "typedRoutes": true
}
```

Enables TypeScript types for all Expo Router route paths.

---

## Environments

**File:** `config/environment.ts`

The app reads the environment from `EXPO_PUBLIC_ENVIRONMENT`, and falls back to `"development"`.

**File:** `config/endpoints.ts`

Each environment points to an API gateway:

| Environment | API | Web app |
|---|---|---|
| `development` | `https://staging-api.ekoru.cl` | `https://staging-app.ekoru.cl` |
| `staging` | `https://staging-api.ekoru.cl` | `https://staging-app.ekoru.cl` |
| `production` | `https://api.ekoru.cl` | `https://app.ekoru.cl` |

> **Note:** To use an API on your own machine, change `devBase` in `config/endpoints.ts` to its address in the local network. Don't commit it.

---

## Running the App Locally

The app has native modules that **Expo Go doesn't include** (MMKV, MapLibre, Sentry), so it runs in a **development build**: a version of the app with them inside, that loads the JavaScript from your computer.

```bash
# Make a development build on this computer and install it
npm run android
npm run ios

# …or make it with EAS
npm install -g eas-cli
eas login
eas build --profile development --platform android
eas build --profile development --platform ios
```

With the build installed, only the dev server is needed. Make another one when a native package or `app.json` changes. The `android/` folder is generated and git ignores it, so make it again first: `npx expo prebuild --platform android`.

```bash
npm start
```

---

## EAS Build Profiles

**File:** `eas.json`

| Profile | Distribution | Environment | Android output |
|---|---|---|---|
| `development` | Internal | development | APK (debug), with the dev client |
| `preview` | Internal | staging | APK |
| `production` | Store | production | AAB (release) |

All profiles extend a `base` config that sets Node 22 and a shared cache key.

`preview` and `production` are release builds, and Android shrinks those: R8 removes the native code that looks unused and renames the rest. A library that works in development can fail there; the `expo-build-properties` plugin gives it the rules it needs, in `android.extraProguardRules`. None needs them today. Each build sends Sentry the list of names, next to the source maps, so `SENTRY_AUTH_TOKEN` has to be set.

`autoIncrement: true` on the production profile lets EAS manage build numbers automatically so you don't have to bump them manually before every release.

Before compiling, `preview` and `production` run `npm run check` (`scripts/eas-build-checks.cjs`): types, lint, tests and every GraphQL operation against staging. A failure stops the build, so deploy to staging what a new operation needs before building.

---

## Links to EKORU

A link to an item or a seller of `app.ekoru.cl` opens in the app. `app.json` claims them (`intentFilters` for Android, `associatedDomains` for iOS), and `app/+native-intent.ts` turns `/es-CL/product/12` into the app's `/product/12`.

Phones only trust the app once the web publishes these two files, in `public/.well-known/` of ekoru-web-app.

`assetlinks.json`, with the SHA-256 that `eas credentials` shows for Android. An app installed from Google Play is signed by Google: add the one in Play Console → App signing too.

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "cl.ekoru.app",
      "sha256_cert_fingerprints": ["SHA256_OF_THE_BUILD"]
    }
  }
]
```

`apple-app-site-association`, without an extension and served as `application/json`, with the Apple team id and the `bundleIdentifier` of `app.json`:

```json
{
  "applinks": {
    "details": [
      {
        "appIDs": ["APPLE_TEAM_ID.BUNDLE_IDENTIFIER"],
        "components": [
          { "/": "/*/product/*" },
          { "/": "/*/store-product/*" },
          { "/": "/*/service/*" },
          { "/": "/*/seller/*" }
        ]
      }
    ]
  }
}
```

To try a link on Android before that, with the phone connected:

```bash
adb shell am start -a android.intent.action.VIEW -d "https://app.ekoru.cl/es-CL/product/12" cl.ekoru.app
```

---

## Key Dependencies

| Package | Purpose |
|---|---|
| `expo` (SDK 58), `react-native` 0.88, `react` 19.3 | Runtime |
| `expo-router` | File-based navigation |
| `expo-secure-store` | Encrypted storage for the session |
| `react-native-mmkv` | Fast storage for the cart and the settings |
| `expo-local-authentication` | Fingerprint and face |
| `expo-localization`, `react-i18next` | Locale detection and translations |
| `@apollo/client` 4 | GraphQL client |
| `zustand` | State management |
| `nativewind` | Tailwind CSS for React Native |
| `@maplibre/maplibre-react-native` | The recycling map, with the free tiles of OpenFreeMap: no key |
| `lucide-react-native` | Icon set |

---

## CI with GitHub Actions

**File:** `.github/workflows/ci.yml`

Runs on every PR and push to `main` / `develop`:

1. Install dependencies (`npm ci`)
2. Generate the types of the routes (`expo customize tsconfig.json`)
3. TypeScript type check (`tsc --noEmit`)
4. ESLint (`expo lint`)
5. Jest test suite (`npm test`)

EAS builds and store submissions are triggered manually via the EAS CLI — not automated.

---

## New Architecture

The app runs with React Native's **New Architecture**, which is Expo's default. This activates:

- **JSI (JavaScript Interface)** — synchronous native module calls
- **Fabric** — new concurrent rendering engine
- **TurboModules** — lazy-loaded native modules

All dependencies must be compatible with the New Architecture. Verify compatibility when adding new native packages.
