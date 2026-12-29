# Homologating ekoru-mobile to the ekoru-web-app architecture

**Goal:** make `ekoru-mobile` mirror `ekoru-web-app`'s **feature-first architecture**
and share its **logic layer** (GraphQL operations, hooks, types, i18n content),
while keeping the parts that *must* differ on a native platform: **components,
styles, routing, and the data-loading seams**.

> The web app's own architecture rules live in
> [`ekoru-web-app/docs/ARCHITECTURE.md`](../../ekoru-web-app/docs/ARCHITECTURE.md).
> This document is the mobile-side translation of those rules.

Both apps talk to the **same federated GraphQL gateway** and the same REST auth /
image endpoints. So the data contract is identical — only the runtime differs
(Next.js React Server Components vs. Expo React Native). The web app's most
distinctive traits (async server-component screens, `DictionaryProvider`, Next.js
API routes) **cannot exist in React Native**, so we keep mobile's native
equivalents and homologate everything above them.

---

## 1. The golden rule

For every feature, three things follow the web app:

1. **Folder structure** — `features/<name>/{screens,ui,hooks,i18n,types.ts,constants,utils}`.
2. **Shared logic** — GraphQL operations, hooks and types **start from the web's**, swap
   their platform dependencies, and keep only what this app uses (§2).
3. **i18n content** — same namespaces; a text both apps show has the same key and copy.

What is *allowed* to differ (and must, on RN):

- **UI components** — rebuilt with React Native primitives. Their styles are the
  web's Tailwind classes (§6).
- **Routing** — expo-router file routes instead of Next.js `app/[lang]`.
- **Data-loading seams** — Apollo provider, i18next, secure-store auth, REST image
  upload (all already wired natively).

**Nothing is kept for later.** Code, texts, assets and packages that nothing uses are
deleted, also when a copy from the web brings them along. Git keeps the old ones.

---

## 2. What copies from the web vs. what adapts

| Layer | Mobile treatment |
| --- | --- |
| `graphql/<domain>/{queries,fragments,mutations}.ts` | **Same operations, fewer fields**: copy the operation, then ask only for what this app shows. |
| `features/<name>/types.ts` | **Copy, then trim** to exactly what the operation asks for. |
| `features/<name>/hooks/use*.ts` | **Copy the data logic**, swap deps: navigation, toast, i18n, session (§4). |
| `features/<name>/i18n/locales/*.json` | **Copy the content** of the texts in use, one file per locale with the web's names (`es-CL.json`, `es-AR.json`, …). |
| `store/`, `utils/`, `types/`, `constants/` | Shared logic; keep both apps in step. |
| `features/<name>/screens/*.tsx`, `ui/*.tsx` | **Rebuild** with the shared components and Tailwind classes (§4, §6). The web is the reference for structure and copy keys. |
| `app/**` routes | **Rebuild** as expo-router files (§5). |

### Rules for GraphQL

- Every entity asks for its `id`, also the nested ones (`profile`, `translation`, `county`,
  `region`). Without it, Apollo can't merge two answers and one overwrites the other.
- What has no `id`, such as `EnvironmentalImpact`, is only asked for through its shared
  fragment, so that every answer has the same fields.
- One fragment per kind of card. Lists, highlights and favorites use the same one.
- A mutation whose answer nobody reads returns `{ id }`.
- `npm run check:graphql` validates every operation against staging.

---

## 3. Web → Mobile equivalents

| Concern | Web (Next.js RSC) | Mobile (Expo RN) |
| --- | --- | --- |
| Screen component | `async function X({ lang })`, `await getXDictionary(lang)`, `<DictionaryProvider>` | plain client component; `useTranslation(NAMESPACE)`, with `NAMESPACE` from the feature's `i18n`, which also registers its texts |
| i18n system | bespoke async loaders + `NestedKeyOf` + `DictionaryProvider` | **i18next / react-i18next** (`registerTranslations` + `useTranslation`) |
| Current language | `[lang]` route param | `useApiLanguage()` in queries; `i18n.language` / `appLanguage` elsewhere |
| Markup primitives | `div`, `span`, `p`, `img`, `a`, `button` | `View`, `Text`, `Image`, `Pressable`, `ScrollView`, `FlatList` |
| Styling | Tailwind `className` | Tailwind `className` through NativeWind (see §6) |
| Navigation | `useNavigation` / `next/link` / `useRouter` | `useAppRouter` (`@/hooks/useAppRouter`) / expo-router `Link` |
| Route params | `useParams` / `useSearchParams` | expo-router `useLocalSearchParams` |
| Toasts | `useToast` | `showSuccess` / `showError` / `showInfo` (`@/lib/toast`) |
| Auth session | httpOnly cookie via Next API routes | JWT in **expo-secure-store**; `useAuthStore.setSession(token, seller, refresh)` |
| REST calls (login, image upload) | `lib/api/*` (server) | `@/api/*` (client, axios) |
| Apollo client | `ApolloWrapper` (RSC) | single client in `lib/apollo.ts`, `<ApolloProvider>` in `app/_layout.tsx` |
| Images | `next/image` | `RemoteImage` / `Avatar`: they resolve the stored path and show a placeholder if it fails |
| Icons | lucide-react | **lucide-react-native** |
| Logging | console | `@/lib/logger`, which also decides what Sentry keeps |

---

## 4. Rebuilding a screen (the pattern)

Web screen (RSC): resolves `lang`, `await`s a dictionary, wraps children in a
`DictionaryProvider`. **Mobile has no RSC**, so:

```tsx
// features/<name>/screens/<Name>Screen.tsx
import { MainLayout, PageBody } from "@/components/Layout";
import { useTranslation } from "react-i18next";
import { NAMESPACE } from "../i18n";

export default function NameScreen() {
  const { t } = useTranslation(NAMESPACE);
  return (
    <MainLayout>
      <PageBody>{/* shared components; data from the feature's hooks */}</PageBody>
    </MainLayout>
  );
}
```

Hook adaptation — keep the GraphQL call, swap the platform deps:

```tsx
// web:    const { replace } = useNavigation(); const toast = useToast();
// mobile: const { replace } = useAppRouter(); import { showError } from "@/lib/toast";
// web:    const params = useParams<{ lang }>(); const lang = params.lang;
// mobile: const language = useApiLanguage(); // as the API spells it
```

---

## 5. Routing

Web: `app/[lang]/(group)/segment/page.tsx` → renders `features/<name>/screens/X`.
Mobile: `app/(group)/segment.tsx` → one line that re-exports the screen:

```tsx
export { default } from "@/features/blog/screens/BlogScreen";
```

No `[lang]` segment — language is global via i18next. Dynamic segments use expo-router
`[id].tsx` and `useLocalSearchParams`.

---

## 6. Styling standard

**Style with Tailwind classes (NativeWind `className`), the same ones as the web**, so
styles can be copied between the two apps.

- Colors, fonts, radii and shadows come from `@/design/tokens`, which
  `tailwind.config.js` reads: change a value there, not in a component.
- `style` is only for what has no class: values worked out at run time, shared
  measures, `transform`, and components that take no `className` (maps, blur).
- Join classes with `clsx`. `cn` (`@/utils/cn`) is for components whose `className`
  prop may override their own classes.
- Badges, chips, labels and icon tiles use the soft gradient (`Badge`, `Chip`,
  `IconTile` or `SoftGradient`, with a `tone`), never a flat pale green.
- Gutters, gaps and card sizes live in `components/Layout/settings.ts`. Build screens
  with `MainLayout`, `PageBody`, `HorizontalScroll` and `CardGrid`, so that a change
  there reaches every screen.
- The tab bar floats, and the pages of the tabs go on behind it down to the edge of the
  screen. `MainLayout` leaves room for it at the end of its scroll. A list or a map that
  fills the page (`scroll={false}`) leaves it with `useTabBarRoom`.

Five things look right on the web and break on a phone:

- `<Pressable style={({ pressed }) => …}>` loses the whole style. Use `active:` classes
  (ESLint reports it).
- `flex-1` inside a parent without a height collapses to 0. Use `grow` or `shrink`.
- A transform or a shadow that arrives after the first render (`isOpen && "rotate-180"`)
  breaks the screen in development, with "Couldn't find a navigation context". Give it a
  resting value: `isOpen ? "rotate-180" : "rotate-0"`, `shadow-none` (ESLint reports the
  first form).
- Tabs and screens stay open under the ones on top. What asks every few seconds, or marks
  something as read, does it only with `useIsFocused`; what must be fresh on each visit
  loads with `useFocusEffect`.
- Some people enlarge their phone's text, up to twice its size. Leave it room to grow: no
  fixed height around a text. Past `LARGE_TEXT` (`@/design/text`), `ButtonRow` puts its
  buttons one under the other, and tabs stop growing.

### Look here before writing a helper

| Need | Use |
| --- | --- |
| The signed-in seller | selectors in `@/store/useAuthStore` (`useSeller`, `useIsAuthenticated`, `useDisplayName`, …) |
| Any other seller's name, photo, type or location | `useProfileData(seller)`; outside a component, `@/utils/seller` |
| "Is this mine?" / "sign in first" / signing out | `useIsOwner` / `useRequireAuth` / `useSignOut` |
| Is this section or delivery on? | `isFeatureEnabled` and `HAS_DELIVERY` in `@/constants/features` |
| Links to pages | `routes` in `@/utils/routes`, with `useAppRouter` |
| Prices, dates, numbers | `@/utils/formatPrice`, `formatDate`, `formatters` |
| An action that can fail | `attempt` / `errorMessage` in `@/lib/errors` |
| A website or social profile a seller typed | `toWebUrl` / `getSocialProfiles` in `@/utils/links` |
| A web page over the app | `openBrowser` in `@/lib/browser`: it ends when the person is back, on Android too |
| "Are you sure?" | `useConfirm` |
| Going back from a form in steps | `useStepBack`: one step at a time, with the header's arrow, Android's Back and the iPhone's gesture |
| Closing with Android's Back something that isn't a `Modal` | `useBackHandler` |
| Where the phone is | `allowLocation` / `currentPosition` in `@/lib/location`; `useOnReturn` looks again after the phone's settings |
| Uploading a photo | `useImagePicker` to choose it, which also shrinks it; `@/api/images` to send it |
| A category tree, or a page of what a category lists | `useCatalog` / `useCategoryListing` |
| A query that asks again every few seconds | `askEvery` in `@/lib/polling`: nothing while it is skipped, which Apollo doesn't do by itself |
| A list with pages, filters or an order to pick | `useStableQuery` keeps the current page on screen while the next one loads; `useListFilters`, and `Filters` for its sheet |
| Nothing to show yet | `ListPlaceholder` (a list), `ItemFallback` (an item), `error` and `onRetry` on a rail: they tell loading, failed, missing and empty apart |

---

## 7. Naming & structure standard

A file name says what the file is on its own, without its folder.

| Path | Rule |
| --- | --- |
| `features/<name>/` and subfolders | lowercase / camelCase |
| `features/**/screens/*.tsx` | PascalCase, and **file and component both end in `Screen`**: `LoginScreen.tsx`, `BlogPostScreen.tsx`. The web leaves the suffix out. |
| `features/**/ui/*.tsx` | PascalCase, named after what it draws (`DealCard`, `QuoteForm`); never `Screen` |
| `features/**/hooks/*` | camelCase `use*`, `.ts` (only `.tsx` if it renders JSX) |
| `features/**/i18n/locales/*.json` | one per supported locale, named after its BCP 47 tag: `es-CL.json`, `es-AR.json`, `en-US.json`, `en-CA.json`, `fr-CA.json`, `pt-BR.json` |
| `features/**/types.ts` | single file (add a `types/` folder only if it grows large) |
| `features/**/ui/` | flat, unless a feature has many screens: then one folder per screen (`profile/ui/settings/`, `publish/ui/steps/`), with its own `i18n/` when the texts are only its own |
| `components/<Group>/<Name>/` | **Grouped** like web: `Primitives/`, `Patterns/`, `Layout/`, `Overlays/`, `Feedback/`, `Navigation/`, `Cards/`. PascalCase group + component (e.g., `components/Primitives/Text/Text.tsx`) |

- A component or hook is the default export of a file named after it. Named exports are for
  its small companions (`SwitchRow`, `RecordField`), `Text`, `Title` and `components/Layout`.
- `components/` and `hooks/` never import code from `features/`, only types.
- Comments are one line, and only for what the code can't say.
- Screens show **live GraphQL data**, never fixtures. What has no data yet stays hidden or
  says "Próximamente", through a switch in `constants/features.ts`.

---

## 8. Per-feature homologation checklist

1. **graphql**: copy the missing operations from the web and trim them (§2).
2. **types**: `features/<name>/types.ts`, with exactly the fields the operations ask for.
3. **hooks**: port each `use*` hook; swap nav/toast/i18n/session deps only.
4. **i18n**: one file per locale, with the same keys in the six; `i18n/index.ts` registers
   them with `registerTranslations`. `i18n/locales.test.ts` fails if one is missing.
5. **screens + ui**: `<Name>Screen` with the shared components and Tailwind classes.
6. **routes**: one file that re-exports the screen; if several screens link to it, add it
   to `utils/routes.ts`.
7. **clean up**: delete whatever this left without use, texts included.
8. **verify**: `npm run check` (types, lint, tests and GraphQL against staging) stays green.

---

## 9. Features & status

Every screen shows live data.

| Feature | What it has | Not here yet |
| --- | --- | --- |
| auth | sign-in (with an e-mailed code when it's on), sign-up, password recovery, app lock | |
| home | hero, nearby, highlights of the three catalogs | |
| marketplace | second-hand catalog by department, and its product page, to ask to buy or to swap | |
| stores | store products by category, and their page | |
| services | services by category, their page, booking and quote requests | |
| reviews | reading them on store products and services, and writing them after buying | |
| seller | the page of a person, a store or a provider | |
| search | the three catalogs at once, in the country the person explores | |
| cart | cart by store, checkout and payment result; second-hand products go through deals | delivery: see below |
| deals | agreements between people: ask to buy, propose a swap, accept, decline, confirm with photo, cancel, ask EKORU for help | |
| chat | inbox and conversation | |
| profile | menu, edit, listings, orders, sales, quotes, bookings, payments, favorites, impact, plan, settings, pausing and deleting the account | connecting Mercado Pago, which is done on the web |
| publish | wizard and edit screen for second-hand products, store products and services | |
| recycle | map of recycling points, from OpenStreetMap | |
| notifications | list, the unread count on the bell and the route each one opens | |
| legal | terms in force and the gate that asks to accept them | |
| contact | form, and reporting a listing or an account | |
| tracking | anonymous counts of items viewed and results opened | |
| community | categories, events and reservations. **Off** | creating events, attendance and reports |
| blog | topics and posts. **Off** | rich text: a post is shown as plain text |

What is off sits behind a switch in `constants/features.ts`, the same ones as the web:

- `community`, `blog`: in the menu as "Próximamente".
- `homeDelivery`: until there is a delivery partner. It works end to end, at the flat rate
  that `ekoru-transactions` charges for now: agree on the real one before turning it on.
- `courierShipping`: needs quotes too. `ekoru-transactions` rejects these orders today.

---

## 10. Notes & gotchas

### Where a component goes
`components/` follows the web app's categories: **Primitives** (one control or text:
Button, Chip, Input, Avatar…), **Patterns** (several primitives together: PageHero,
SectionCard, ListRow…), **Overlays** (Modal, BottomSheet, PhotoViewer…), **Feedback**
(Loading, EmptyState, LoadError, Toast…), **Navigation** (Header, TabBar, Drawer),
**Cards** and **Layout** (the measures and containers every screen shares).

Shared components are one folder with the component in it. A specific one that always
receives the same data, such as a card, keeps its own `ui/`, `hooks/`, `constants/` and
`i18n/` inside its folder.

### Typed routes
`tsc` knows the routes from `.expo/types/router.d.ts`, which isn't committed. `expo start`
keeps it up to date; without it running, `npx expo customize tsconfig.json` writes it
after adding or renaming a file in `app/`. No route needs a cast.

### Changing something native
`android/` and `ios/` are generated and aren't committed: a change goes in `app.json`, or in
a plugin in `plugins/`, and needs a new build.

`withShortBuildPaths` lets Android build on Windows. The Ninja that Android installs (1.10)
stops at paths of 260 characters, so the plugin has CMake shorten them. Delete it once
Android brings Ninja 1.12, which takes long paths.

### Changing screen while something spins
On the New Architecture, ending a spinner and navigating in two steps crashes ("View
already has a parent"). The actions of `useAppRouter` take a second argument for the state
that changes along with the screen: `replace("/(tabs)", () => setLoading(false))`.

### Leftover git worktree
`ekoru-mobile/.claude/worktrees/keen-wright-03dfd1/` is a full repo copy from a
prior agent session. **Exclude it** from greps/searches (`grep -v worktrees`) and
ignore it in typecheck output — it is not part of the app and editing it does
nothing. Consider removing it once confirmed unneeded.
