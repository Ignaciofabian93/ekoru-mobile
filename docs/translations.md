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
- **The API speaks languages, not locales.** Pass `useApiLanguage()`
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

The root namespace holds what several features or the shared components say. `useTranslation()`, without a namespace, reads it:

| Group | Texts |
|---|---|
| `common` | Buttons and states: retry, close, continue, "Próximamente"… |
| `tabs` | The tab bar |
| `seller` | Types of account, and the name of someone without one |
| `condition` | The condition of a product |
| `chat` | Conversations, which have no namespace of their own |
| `listing` | What the three kinds of listing share: stock, units, prices, and the notices of its owner |
| `locationNotice` | The notice to a seller without a full address, whom search leaves out |
| `errorScreen`, `camera` | A crash, an unknown page, and the camera without permission |

---

## Scoped Namespaces

Each feature keeps its texts in a namespace of its own, separate from the root. This keeps translation files small and next to what uses them.

- Most features have one: `features/<name>/i18n/`.
- The bigger screens of the profile have their own: `features/profile/ui/<screen>/i18n/`.
- So do the shared components with texts, such as the drawer or the cards: `components/<Group>/<Name>/i18n/`.

### How it works

```
features/
└── blog/
    └── i18n/
        ├── index.ts       ← registers the namespace
        └── locales/       ← one JSON per supported locale
```

**File:** `features/blog/i18n/index.ts`

```typescript
import { registerTranslations } from "@/i18n";
import enCA from "./locales/en-CA.json";
import enUS from "./locales/en-US.json";
import esAR from "./locales/es-AR.json";
import esCL from "./locales/es-CL.json";
import frCA from "./locales/fr-CA.json";
import ptBR from "./locales/pt-BR.json";

const NAMESPACE = "blog";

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

The call runs once, when the module loads. Leaving a locale out fails
the type-check, and `i18n/locales.test.ts` fails when a file is missing or its
keys or `{{placeholders}}` differ from `es-CL`.

### Using translations in a component

```typescript
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n"; // also registers the namespace

const { t } = useTranslation(NAMESPACE);

// Basic key
t("noArticles")

// Interpolation: "Version {{version}}"
t("version", { version: terms.version })

// Pluralization: item_one, item_other
t("item", { count: units })
// → "1 item" or "3 items"
```

Always import `NAMESPACE` instead of writing its name: the import is what loads the texts.

### Keys

- Grouped by the part of the screen that shows them (`sales.filter.all`).
- A text used by two features goes to the root, under `common` if it isn't about anything in particular.
- **A text that nothing shows is deleted**, in the six files. The web's extra keys aren't copied.
- A new text needs its six translations at once: `es-AR` with voseo ("elegí", "tenés"), and `en-CA` with its spelling.

---

## Language Switching at Runtime

**File:** `features/profile/ui/settings/LanguagesSection.tsx`

The user can change language in Settings → Language:

```typescript
// Changes UI language immediately
i18n.changeLanguage(code);

// Kept on the phone for the next launch
storageSet(LANGUAGE_STORAGE_KEY, code);
```

The change takes effect instantly across all components using `useTranslation`. No app restart is required.

The options are `LANGUAGES_AVAILABLE` in `constants/settings.ts`.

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
2. Create `features/<name>/i18n/index.ts` following the pattern above
3. Use `useTranslation(NAMESPACE)` in components, with `NAMESPACE` from `../i18n`
