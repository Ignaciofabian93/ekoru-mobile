# Translations

This document explains how internationalization (i18n) works in the EKORU mobile app — at the root level and inside each feature.

---

## Stack

| Package | Role |
|---|---|
| `i18next` | Core i18n engine |
| `react-i18next` | React bindings (`useTranslation` hook) |
| `expo-localization` | Reads the device's locale setting |

---

## Supported Locales

The app is translated per country, not just per language, with the same locales
as the web app: `es-CL` and `es-AR` share Spanish but differ in vocabulary
(comuna/localidad, carro/carrito, tú/vos), and `en-US`/`en-CA` differ in
spelling.

| Locale | Language |
|---|---|
| `es-CL` | Spanish, Chile (default and fallback) |
| `es-AR` | Spanish, Argentina |
| `en-US` | English, United States |
| `en-CA` | English, Canada |
| `fr-CA` | French, Canada |
| `pt-BR` | Portuguese, Brazil |

The list is `SUPPORTED_LANGUAGES` in `constants/settings.ts`.

- **Choosing a locale** (`lib/locale.ts`, with the rules in `i18n/locale.ts`,
  which mirror the web's): the locale stored in MMKV wins, then the phone's
  languages. The phone's region only picks the variant, so `es` in Argentina is
  `es-AR`, and an unshipped one such as `es-MX` is `es-CL`. A bare language
  stored by an older version (`es`) is upgraded the same way.
- **The API speaks languages, not locales.** Pass `apiLanguage(i18n.language)`
  (`"es-AR"` → `"ES"`) to GraphQL `language` arguments, never
  `i18n.language.toUpperCase()`.
- **Formatting** uses the locale directly: `Intl.DateTimeFormat(i18n.language, …)`.
- **Amounts are in CLP in every locale**, so a label that names the currency
  says CLP whatever the language.

---

## Root i18n Setup

**File:** `i18n/index.ts`

The root i18n instance is initialized once at app startup with the root
translations, in the locale resolved by `lib/locale.ts`. It also exports
`registerTranslations`, which each feature uses to add its own.

### Root Locale Files

```
i18n/
├── index.ts
├── locale.ts        ← locale rules and apiLanguage()
└── locales/
    ├── es-CL.json
    ├── es-AR.json
    ├── en-US.json
    ├── en-CA.json
    ├── fr-CA.json
    └── pt-BR.json
```

The root namespace covers app-wide UI strings:

- Tab bar labels: `home`, `marketplace`, `stores`, `publish`, `services`, `education`, `notifications`, `recycle`, `profile`
- Screen titles and generic navigation labels
- Location confirmation dialog: `detectedTitle`, `detectedSubtitle`, `confirm`, `notMyLocation`

---

## Feature-Scoped Namespaces

Each feature maintains its own translation namespace, separate from the root. This keeps translation files small and co-located with their feature.

### How it works

Each feature has an `i18n/` directory:

```
features/
└── profile/
    └── i18n/
        ├── index.ts       ← registers the namespace
        └── locales/       ← one JSON per supported locale
```

**File:** `features/profile/i18n/index.ts`

```typescript
import { registerTranslations } from "@/i18n";
import enCA from "./locales/en-CA.json";
import enUS from "./locales/en-US.json";
import esAR from "./locales/es-AR.json";
import esCL from "./locales/es-CL.json";
import frCA from "./locales/fr-CA.json";
import ptBR from "./locales/pt-BR.json";

const NAMESPACE = "profile";

registerTranslations(NAMESPACE, {
  "es-CL": esCL,
  "es-AR": esAR,
  "en-US": enUS,
  "en-CA": enCA,
  "fr-CA": frCA,
  "pt-BR": ptBR,
});

export { NAMESPACE };
```

The call runs once, when the feature module loads. Leaving a locale out fails
the type-check, and `i18n/locales.test.ts` fails when a file is missing or its
keys or `{{placeholders}}` differ from `es-CL`.

### Using translations inside a feature screen

```typescript
import "@/features/profile/i18n"; // side-effect: registers the namespace
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

const { t } = useTranslation(NAMESPACE);

// Basic key
t("editProfile")

// Interpolation
t("greenImpactSubtitle_other", { name: seller.profile.firstName })

// Pluralization
t("item", { count: order.itemCount })
// → "1 item" or "3 items"
```

---

## Language Switching at Runtime

**File:** `features/profile/ui/settings/LanguagesSection.tsx`

The user can change language in Settings → Language:

```typescript
// Changes UI language immediately
i18n.changeLanguage(lang.code);

// Kept on the phone for the next launch
storageSet(LANGUAGE_STORAGE_KEY, lang.code);
```

The change takes effect instantly across all components using `useTranslation`. No app restart is required.

The options are `LANGUAGES_AVAILABLE` in `constants/settings.ts`.

---

## Profile Feature Translation Keys

The profile namespace (`features/profile/i18n/locales/`) covers:

**Navigation & menu:**
`editProfile`, `changePassword`, `orderHistory`, `favorites`, `environmentalImpact`, `subscription`, `settings`, `logOut`

**Profile fields:**
`firstName`, `lastName`, `displayName`, `bio`, `businessName`, `description`, `legalBusinessName`, `taxId`
Plus placeholders for each field: `firstName_placeholder`, etc.

**Address:**
`phone`, `address`, `county`, `city`, `region`, `country`

**Seller types:**
`sellerType_PERSON`, `sellerType_STARTUP`, `sellerType_COMPANY`

**Subscription plans:**
`plan_FREEMIUM`, `plan_BASIC`, `plan_ADVANCED`, `plan_STARTUP`, `plan_EXPERT`

**Password change:**
`currentPassword`, `newPassword`, `confirmNewPassword`, `updatePassword`
`error_fillFields`, `error_passwordMismatch`

**Settings sections:**
`pushNotifications`, `emailNotifications`, `orderUpdates`, `communityUpdates`, `securityAlerts`, `weeklySummary`, `twoFactorAuth`
`language`, `currency`, `detectedCurrency`, `about`, `version`, `termsOfService`, `privacyPolicy`

**Order history:**
`noOrders`, `total`
`item_one` (singular), `item_other` (plural) — used with `{ count }` interpolation
`status_Delivered`, `status_Shipped`, `status_Processing`, `status_Cancelled`

**Favorites:**
`noFavorites`, `browseMarketplace`

**Environmental impact:**
`yourGreenImpact`, `greenImpactSubtitle_other` (with `{{name}}` interpolation)
`co2Saved`, `itemsRecycled`, `waterSaved`, `equivalentTrees`
`howCalculated`, `calculationExplanation`

**Guest screen:**
`joinCommunity`, `guestSubtitle`
`perk_points_title`, `perk_points_desc`
`perk_impact_title`, `perk_impact_desc`
`perk_badge_title`, `perk_badge_desc`
`perk_deals_title`, `perk_deals_desc`
`perk_trees_title`, `perk_trees_desc`
`createAccount`, `signIn`

---

## Adding a New Locale

1. Add it to `SUPPORTED_LANGUAGES` and `LOCALE_NAMES` in `constants/settings.ts`
   (and to `DEFAULT_LOCALE_BY_LANGUAGE`, plus `API_LANGUAGE` in `i18n/locale.ts`,
   if it is a new language).
2. Add a `<locale>.json` to every `locales/` folder, and an entry to every
   `i18n/index.ts`.

The type-check and `i18n/locales.test.ts` list anything missed. Add it to the
web app too, so both ship the same locales.

---

## Adding a New Feature with Translations

1. Create `features/<name>/i18n/locales/<locale>.json`, one per supported locale
2. Create `features/<name>/i18n/index.ts` following the profile pattern
3. Import the i18n side-effect at the top of each screen: `import "@/features/<name>/i18n";`
4. Use `useTranslation(NAMESPACE)` in components
