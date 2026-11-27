# Profile Feature

## Overview

The `profile` feature covers everything a logged-in seller can view or change about their own account: personal/business details, photos, password, two-factor authentication, notifications, language/currency settings, order history, favourites, environmental impact, and subscription tier.

```
features/profile/
├── constants/
│   ├── imageSize.ts        ← cover/avatar pixel constants
│   └── menuRows.ts         ← hook that builds the navigation menu items
├── docs/                   ← you are here
├── hooks/
│   ├── useChangePassword.tsx
│   ├── useLocation.tsx
│   ├── useProfileData.tsx
│   ├── useSettings.tsx
│   └── useTwoFactorAuth.tsx
├── i18n/
│   ├── index.ts
│   └── locales/
│       ├── en.json
│       ├── es.json
│       └── fr.json
├── screens/
│   ├── ChangePasswordScreen.tsx
│   ├── EditProfileScreen.tsx
│   ├── EnvironmentalImpactScreen.tsx
│   ├── FavoritesScreen.tsx
│   ├── GuestScreen.tsx
│   ├── OrderHistoryScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── SettingsScreen.tsx
│   ├── SubscriptionScreen.tsx
│   ├── TwoFactorAuthScreen.tsx
│   └── legal/
│       ├── PrivacyPolicyScreen.tsx
│       └── TermsOfServiceScreen.tsx
├── tests/
│   ├── useChangePassword.test.ts
│   ├── useProfileData.test.ts
│   ├── useSettings.test.ts
│   └── useTwoFactorAuth.test.ts
├── ui/
│   ├── AboutSection.tsx
│   ├── CurrencySection.tsx
│   ├── LanguagesSection.tsx
│   ├── NotificationsSection.tsx
│   ├── editProfile/
│   │   ├── BusinessInfoForm.tsx
│   │   ├── ContactForm.tsx
│   │   ├── LocationForm.tsx
│   │   └── PersonInfoForm.tsx
│   ├── layout/
│   │   └── Container.tsx
│   └── main/
│       ├── CoverImage.tsx
│       ├── Identity.tsx
│       ├── NavigationMenu.tsx
│       ├── PhotoPicker.tsx
│       ├── ProfileDetails.tsx
│       ├── ProfileImage.tsx
│       └── ProfileImageModal.tsx
└── utils/
    ├── formatters.ts
    └── resolveImage.ts
```

---

## Screens & Routes

All profile screens are in the `(profile)` Expo Router group (`app/(profile)/`).

| Route | Screen | Description |
|---|---|---|
| `/(profile)/` | `ProfileScreen` | Main profile overview with photo, identity, and navigation menu |
| `/(profile)/edit-profile` | `EditProfileScreen` | Multi-section form for personal/business/contact/location data |
| `/(profile)/change-password` | `ChangePasswordScreen` | Change account password via `UPDATE_PASSWORD` mutation |
| `/(profile)/two-factor-auth` | `TwoFactorAuthScreen` | Enable / disable biometric 2FA |
| `/(profile)/order-history` | `OrderHistoryScreen` | Past purchase list |
| `/(profile)/favorites` | `FavoritesScreen` | Saved products and stores |
| `/(profile)/environmental-impact` | `EnvironmentalImpactScreen` | CO₂ saved, items recycled, water saved |
| `/(profile)/subscription` | `SubscriptionScreen` | Current plan and upgrade options |
| `/(profile)/settings` | `SettingsScreen` | Notifications, language, currency preferences |

Unauthenticated users see `GuestScreen` (rendered by `ProfileScreen` when `seller` is `null`).

---

## Hooks

### `useProfileData`

Manages **all edit-profile state and mutations** in one place.

| Return value | Description |
|---|---|
| `seller` | The current `Seller` from the auth store |
| `personValues` / `bizValues` | Controlled form state for the active profile type |
| `contactValues` | Phone, website, social links, preferred contact method |
| `locationValues` | Country → Region → City → County cascade |
| `isSaving` | Aggregate loading flag across all three mutations |
| `handleLocationChange(key, value)` | Cascades null-outs for dependent fields on change |
| `handleSave()` | Fires `UPDATE_SELLER`, `UPDATE_PERSON_PROFILE` / `UPDATE_BUSINESS_PROFILE` in parallel, then merges results back into the auth store |

### `useChangePassword`

Wraps the `UPDATE_PASSWORD` GraphQL mutation.

| Return value | Description |
|---|---|
| `currentPassword`, `newPassword`, `confirmPassword` | Controlled string values |
| `loading` | True while mutation is in-flight |
| `handleSubmit()` | Validates inputs, fires `UPDATE_PASSWORD`, shows a success/error toast, navigates back on success |

### `useSettings`

Manages seller notification and locale preferences.

| Return value | Description |
|---|---|
| `sellerPreferences` | `Partial<SellerPreferences>` — current toggle/select values |
| `handleSellerPreferences({preference, value})` | Updates a single preference key |
| `submitSellerPreferences()` | Fires `UPDATE_SELLER_PREFERENCES` and persists biometric flag via `setBiometricEnabled` |
| `loadingPreferences` | True while mutation is in-flight |

### `useTwoFactorAuth`

Drives the Security section of Settings (WEB-20).

| Return value | Description |
|---|---|
| `enabled` | The account's `SellerPreferences.enableTwoFactorAuth` |
| `biometric` | Whether this phone is trusted for biometric sign-in |
| `biometricsAvailable` | Whether the phone can keep a secret behind biometrics |
| `busy` | `"twoFactor"`, `"biometric"` or `null` while a switch saves |
| `toggleTwoFactor(next)` | Saves the preference; turning it off also forgets this phone (the server forgets all of them) |
| `toggleBiometric(next)` | Trusts this phone (`POST /session/devices`, secret kept behind biometrics) or removes it |

---

## GraphQL Queries & Mutations

All profile mutations are in `graphql/auth/profile.ts`.

### `UPDATE_SELLER`

Updates seller-level fields (phone, website, location, social links, preferred contact method).

```graphql
mutation UpdateSeller($input: UpdateSellerInput!) {
  updateSeller(input: $input) { ...SellerFields }
}
```

### `UPDATE_PERSON_PROFILE`

Updates `PersonProfile` fields (firstName, lastName, displayName, bio, birthday, allowExchanges).

```graphql
mutation UpdatePersonProfile($input: UpdatePersonProfileInput!) {
  updatePersonProfile(input: $input) { ...PersonProfileFields }
}
```

### `UPDATE_BUSINESS_PROFILE`

Updates `BusinessProfile` fields (businessName, description, taxId, policies, etc.).

```graphql
mutation UpdateBusinessProfile($input: UpdateBusinessProfileInput!) {
  updateBusinessProfile(input: $input) { ...BusinessProfileFields }
}
```

### `UPDATE_PASSWORD`

Changes the seller's password. Requires the current password for verification.

```graphql
mutation UpdatePassword($currentPassword: String!, $newPassword: String!) {
  updatePassword(currentPassword: $currentPassword, newPassword: $newPassword) {
    id
    email
  }
}
```

### `UPDATE_SELLER_PREFERENCES`

Persists notification toggles, language, currency, and the 2FA flag.

```graphql
mutation UpdateSellerPreferences($input: UpdateSellerPreferencesInput!) {
  updateSellerPreferences(input: $input) { ...SellerPreferencesFields }
}
```

---

## Two-Factor Authentication (2FA)

Two-step verification is an account setting (`SellerPreferences.enableTwoFactorAuth`, WEB-20), the same one the web shows, and the gateway enforces it at sign-in.

**Sign-in** (`features/auth/hooks/useLogin.tsx`):
1. `Login` sends `twoFactor: true` (this build can show the step) and the trusted-phone id, if any.
2. With the setting on, the gateway answers with a challenge instead of tokens.
3. If the challenge offers `BIOMETRIC`, the app reads the phone's secret from the keychain, which shows the fingerprint or face prompt, and sends it to `/session/auth/verify`.
4. Otherwise, or if the prompt is cancelled or the phone was removed, the app asks for an emailed code (`/session/auth/resend` when none was sent) and shows `LoginCodeForm`.
5. Wrong codes count toward the account's 8-attempt lock; after 5 on one challenge the person signs in again.

**Trusting a phone** (Settings → Security, only while the setting is on): `POST /session/devices` returns an id and a secret once; `lib/trustedDevice.ts` keeps the secret behind biometrics (`requireAuthentication`). The OS invalidates it when biometrics change, and the app then falls back to the code. Turning the setting off makes ekoru-users forget every trusted phone.

A store build without this code sends no `twoFactor` flag, so the gateway refuses an account with the setting on and says to update the app.

---

## i18n

The profile feature registers two namespaces:

| Namespace | File | Used in |
|---|---|---|
| `"profile"` | `features/profile/i18n/index.ts` | All profile screens and hooks |
| `"profileMain"` | `features/profile/ui/main/i18n/index.ts` | `NavigationMenu`, `Identity`, `ProfileDetails` |
| `"editProfile"` | `features/profile/ui/editProfile/i18n/index.ts` | Edit-profile form sections |

---

## State

Profile data lives in `store/useAuthStore.ts`. After any mutation the hook calls `refreshSeller` to keep the store in sync without a full re-fetch.

Key selectors used by profile screens:

| Selector | Returns |
|---|---|
| `useSeller()` | Full `Seller` object |
| `usePersonProfile()` | `PersonProfile \| null` |
| `useBusinessProfile()` | `BusinessProfile \| null` |
| `useProfileImage()` | Resolved image URL for the avatar |
| `useCoverImage()` | Resolved image URL for the cover banner |
| `useInitials()` | Two-letter initials derived from the display name |

---

## Testing

Tests live in `features/profile/tests/`. Run with:

```bash
npm test
```

Each test file mocks: `react-i18next`, `@/i18n`, `expo-router`, `@/lib/toast`, `@apollo/client/react`, `expo-local-authentication`, and `@/store/useAuthStore` as needed.
