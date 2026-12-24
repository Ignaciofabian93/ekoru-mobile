# Data Flow Diagram

This document describes how data moves through the EKORU mobile app — from app startup through authentication, the app lock and the notifications, to the cart, the location and API communication.

---

## Application Startup

```
App Launch (app/_layout.tsx)
  │
  ├─ lib/locale.ts picks the language before the first render
  │    └─ the one saved on the phone (MMKV), else the phone's own
  │
  ├─ The splash screen stays up until both are ready
  │    ├─ useFonts() — Cabin 400/500/600/700
  │    └─ useAuthStore.hydrate() ← Expo Secure Store: tokens, seller, app lock
  │         └─ state.isHydrated = true
  │
  ├─ useExploreLocationStore.hydrate() ← Expo Secure Store: where they explore from, and how far
  │
  └─ ApolloProvider → DrawerProvider
       ├─ Stack, Drawer and Toast
       ├─ AppLockScreen while the app is locked; otherwise TermsGate
       └─ NavigationTracker — remembers the previous screen, for the source of an item view
```

---

## Authentication Flow

```
User Action: Sign in
  │
  └─ LoginScreen → useLogin()
       │
       ├─ REST POST /session/auth (api/auth/login.ts)
       │    ├─ tokens
       │    └─ two-step verification on → a challenge
       │         ├─ trusted phone → fingerprint or face → POST /session/auth/verify → tokens
       │         └─ e-mailed code → POST /session/auth/verify → tokens
       │
       ├─ Apollo query: Me → seller
       │
       └─ useAuthStore.setSession(token, seller, refreshToken)
            ├─ Expo Secure Store: auth_token, auth_refresh_token, auth_seller
            └─ back to the screen that asked to sign in
```

```
User Action: Register
  │
  └─ RegisterScreen → useRegister()
       │
       ├─ PERSON            → Apollo mutation: RegisterPerson   → sign in
       └─ STARTUP | COMPANY → Apollo mutation: RegisterBusiness → wait for EKORU's approval
```

```
User Action: Sign out
  │
  └─ useSignOut()
       ├─ POST /session/logout: revokes the refresh token, without waiting for the answer
       ├─ useAuthStore.logout()
       │    ├─ Expo Secure Store: deletes the tokens and the seller
       │    ├─ state.seller = null → GuestProfileScreen on the profile tab
       │    └─ lib/apollo.ts empties the API cache, and the screens still open ask again
       └─ Empties the cart
```

---

## App Lock Flow

```
The app opens, or comes back after a minute or more away
  │
  └─ lock on and somebody signed in → state.isLocked = true
       │
       └─ app/_layout.tsx renders <AppLockScreen />
            │
            ├─ useBiometricAuth.authenticate()
            │    └─ expo-local-authentication: fingerprint, face or the phone's passcode
            │         ├─ SUCCESS → useAuthStore.unlock() → the app, where it was
            │         └─ FAILURE → "Unlock" asks again
            │
            └─ "Sign in with my password" → useSignOut() → (auth) stack
```

---

## Notifications Flow

There is no push: the app asks, like the web.

```
NotificationBell, in the header of the tabs
  │
  ├─ useUnreadNotifications() → Apollo query: UnreadNotificationCount
  │    └─ every 30 s, only from the tab in front
  │
  └─ Tap → NotificationsScreen → useNotifications() → Apollo query: MyNotifications
       └─ Tap on one → MarkNotificationRead → notificationRoute(type, relatedId) → its screen
```

---

## Profile Data Flow

```
ProfileScreen renders
  │
  ├─ useSeller() → state.seller, as it was at sign-in or at the last edit
  │    └─ Displays: photo, name, e-mail, points, level, address
  │
  └─ useMyPlan() → Apollo query: MySubscription, asked again on every visit
```

```
EditProfileScreen: Save
  │
  ├─ Apollo mutation: UpdateSeller — contact details and address
  ├─ Apollo mutation: UpdatePersonProfile or UpdateBusinessProfile, by account type
  │
  └─ useAuthStore.refreshSeller() → in memory and in Expo Secure Store
```

```
ChangePasswordScreen: Submit
  │
  └─ Apollo mutation: UpdatePassword — closes every session
       └─ signs in again with the new password
            ├─ works → setSession() → back
            └─ fails, or needs a code → useSignOut() → (auth) stack
```

---

## Settings Flow

Every change saves itself; there is no "Save" button.

```
SettingsScreen
  │
  ├─ Notifications and privacy → usePreferenceSwitch()
  │    └─ e-mails, social links, address → UpdateSellerPreferences
  │
  ├─ Security
  │    ├─ two-step verification → useTwoFactorAuth() → UpdateSellerPreferences
  │    │    └─ fingerprint or face instead of the code → REST /session/devices
  │    └─ app lock → useAppLockSetting() → Expo Secure Store: only on this phone
  │
  ├─ Language → i18n.changeLanguage(code) and MMKV: only on this phone
  │
  └─ Account → useAccountActions(), after a confirmation
       ├─ pause / reactivate → DeactivateAccount / ReactivateAccount
       └─ delete → DeleteAccount → useSignOut() → home
```

---

## Cart Flow

```
User: Add a store product to the cart (signed in)
  │
  └─ useAddToCart() → useCartStore.addItem()
       └─ kept in MMKV ("ekoru_cart"), so it outlives closing the app

User: View the cart
  │
  └─ useCartGroups() → one group per seller, each ordered and paid on its own

User: Check out one group
  │
  └─ CheckoutScreen → useCheckout()
       ├─ Apollo mutation: CreateOrder → CreatePayment
       ├─ openPaymentHandoff() → the provider, in the browser, until the buyer comes back
       │
       └─ OrderConfirmationScreen → usePaymentResult()
            └─ Apollo query: GetPaymentStatus, every 3 s for 90 s, and again when the app comes back
                 └─ COMPLETED → useCartStore.clearGroup()
```

Closing the browser never means "paid": only the API's answer does. Quotes, plans and unpaid orders are paid the same way.

---

## Deal Flow

Second-hand products don't go through the cart: the two people meet, and pay in cash or swap.

```
ProductScreen → DealBar
  │
  ├─ buy  → useProposeDeal() → ProposeSaleDeal
  ├─ swap → ProposeExchangeScreen → ProposeExchangeDeal
  │
  └─ DealsScreen → useDeals(), asked every 15 s
       ├─ whoever sells → AcceptDeal / DeclineDeal
       ├─ both → ConfirmDeal: a photo of the item, or a word about the cash
       └─ DealProblemScreen → CancelDeal / DisputeDeal
```

The menus count the ones waiting for the viewer: `usePendingDeals()`.

---

## Location Flow

```
NearbySection (home) → useComunaDetection()
  │
  ├─ Location already allowed, and no comuna yet → looks it up in silence, once
  │
  └─ "Use my location" → asks for permission, or opens the phone's settings once it can't ask
       │
       ├─ the phone's position, recent or new → coordinates
       ├─ the phone's geocoder → name of the comuna, and country
       │
       └─ useExploreLocationStore.setLocation()
            ├─ Expo Secure Store: explore_location (and explore_radius)
            ├─ Apollo query: GetCountiesNear → listings and businesses of the comunas around
            └─ X-Ekoru-Country header
```

The seller's own address is another matter: it is part of their profile, and what search uses to place their listings.

---

## API Gateway Connection

```
config/endpoints.ts, by EXPO_PUBLIC_ENVIRONMENT
  │
  ├─ development, staging → https://staging-api.ekoru.cl
  └─ production           → https://api.ekoru.cl
       ├─ /graphql  — Apollo Client (lib/apollo.ts)
       ├─ /session  — REST for the session (api/auth)
       └─ /api      — photo uploads (api/images.ts)

All GraphQL requests:
  └─ InMemoryCache caches query results
       └─ Subsequent reads served from cache until invalidated, or until the account changes
```

### Request headers

`lib/clientContext.ts` adds these to every REST and GraphQL request, for guests and sellers alike, so the gateway's logs and metrics can tell builds, phones, languages and sessions apart.

| Header                 | Example                                     |
| ---------------------- | ------------------------------------------- |
| `Accept-Language`      | `es-CL,es;q=0.9,en-US;q=0.8`                |
| `X-Request-Id`         | UUID, new for every request                 |
| `X-Ekoru-Client`       | `ekoru-mobile`                              |
| `X-Ekoru-App-Version`  | `1.0.0`                                     |
| `X-Ekoru-App-Build`    | `42`                                        |
| `X-Ekoru-Environment`  | `production`                                |
| `X-Ekoru-Platform`     | `android`                                   |
| `X-Ekoru-OS-Version`   | `14`                                        |
| `X-Ekoru-Device-Model` | `Google Pixel 8`                            |
| `X-Ekoru-Timezone`     | `America/Santiago`                          |
| `X-Ekoru-Country`      | `CL`, once they share where they explore from |
| `X-Ekoru-Auth`         | `guest` or `authenticated`                  |
| `X-Ekoru-Install-Id`   | UUID, kept until the app is uninstalled     |
| `X-Ekoru-Session-Id`   | UUID, per launch or after 30 minutes away   |

The client supplies all of it, so the gateway may log and count it but never authorize on it. Left out on purpose:

- **Coordinates and comuna.** The country is enough for metrics, and headers end up in access logs.
- **Seller id and email.** The gateway reads who is signed in from the token, which can't be forged.
- **The phone's name** ("Ana's iPhone"), which is personal.
- **User-Agent** stays the platform's own, because the login-alert email shows and parses it.

The counts of items viewed and results opened (`features/tracking/track.ts`) go without the install and session ids, so they identify nobody.

---

## Full Data Flow Summary

```
┌───────────────────────────────────────────────────────────────────┐
│  Device / User                                                    │
│                                                                   │
│  ┌─────────────────────┐      ┌─────────────────────────────┐     │
│  │  Expo Secure Store  │      │  Zustand stores             │     │
│  │  tokens, seller,    │◄────►│  useAuthStore               │     │
│  │  app lock, location │      │  useExploreLocationStore    │     │
│  └─────────────────────┘      │                             │     │
│  ┌─────────────────────┐      │                             │     │
│  │  MMKV               │◄────►│  useCartStore               │     │
│  │  cart, language     │      └──────────────┬──────────────┘     │
│  └─────────────────────┘                     │                    │
│                                              ▼                    │
│  ┌─────────────────────┐      ┌─────────────────────────────┐     │
│  │  Phone              │◄────►│  Screens and hooks          │     │
│  │  biometrics,        │      │                             │     │
│  │  camera, position   │      └──────┬───────────────┬──────┘     │
│  └─────────────────────┘             │               │            │
│                                      ▼               ▼            │
│                          ┌────────────────┐  ┌────────────────┐   │
│                          │  Apollo Client │  │  axios         │   │
│                          │  InMemoryCache │  │  session,      │   │
│                          │                │  │  photos        │   │
│                          └───────┬────────┘  └───────┬────────┘   │
└──────────────────────────────────┼───────────────────┼────────────┘
                                   │ GraphQL           │ REST
                                   ▼                   ▼
                          ┌────────────────────────────────────┐
                          │  EKORU API Gateway                 │
                          │  api.ekoru.cl                      │
                          └────────────────────────────────────┘
```
