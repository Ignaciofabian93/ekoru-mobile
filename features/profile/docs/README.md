# Profile Feature

Everything a signed-in seller sees or changes about their own account. What each screen does is in [docs/features.md](../../../docs/features.md#profile); this covers how the feature is built.

```
features/profile/
├── docs/      ← you are here
├── hooks/     ← one per screen or job
├── i18n/      ← namespace "profile", for the texts several screens share
├── screens/
├── tests/
├── ui/        ← one folder per screen; the bigger ones have their own i18n/
└── utils/     ← types and rules of orders, sales, bookings, quotes, plans and impact
```

---

## Routes

All in `app/(profile)/`. The profile tab (`app/(tabs)/profile.tsx`) renders the same `ProfileScreen`, which shows `GuestProfileScreen` to somebody who isn't signed in.

| Route | Screen |
|---|---|
| `/(profile)` | `ProfileScreen` |
| `/(profile)/edit-profile` | `EditProfileScreen` |
| `/(profile)/change-password` | `ChangePasswordScreen` |
| `/(profile)/messages`, `/(profile)/messages/[id]` | `ChatInboxScreen`, `ChatThreadScreen` (from `features/chat`) |
| `/(profile)/listings` | `MyListingsScreen` |
| `/(profile)/order-history` | `OrderHistoryScreen` |
| `/(profile)/sales` | `SalesScreen` |
| `/(profile)/bookings` | `BookingsScreen`; `?tab=received` for the provider's |
| `/(profile)/quotes` | `QuotationsScreen`; `?tab=received` for the provider's |
| `/(profile)/payments` | `PayoutSetupScreen` |
| `/(profile)/favorites` | `FavoritesScreen` |
| `/(profile)/environmental-impact` | `EnvironmentalImpactScreen` |
| `/(profile)/subscription` | `SubscriptionScreen` |
| `/(profile)/settings` | `SettingsScreen` |
| `/(profile)/review` | `WriteReviewScreen` (from `features/reviews`) |

`useMenuRows` decides which ones the menu offers, by type of account, and counts the messages and deals that wait.

---

## Data

| Data | Where it comes from |
|---|---|
| The seller | `useAuthStore`, as it was at sign-in or at the last edit. After saving, `refreshSeller` updates it without asking for everything again |
| The plan | `useMyPlan` → `MY_SUBSCRIPTION`, asked again on every visit, so one paid on the web shows too |
| Listings | `useMyListings`, by type: a mixed business has both store products and services. `useListingActions` pauses, publishes again and deletes |
| Orders, sales, bookings, quotes | `useRecords`: others can change them, so it shows what it has while it asks again |
| Favorites | `useFavorites`: only the open tab loads |
| Impact | `useImpactYear`: one year at a time |

### Saving

- `useEditProfile` holds the forms of the screen. On save, it sends `UPDATE_SELLER` and the mutation of the profile at the same time, and merges both answers into the store.
- `usePhotoUpload` uploads the photo or the cover over REST and updates the store.
- `useSavePreferences` saves the notifications and two-step verification, on the server and on the device. Each switch saves itself.
- `useChangePassword` signs in again after the change, because the API closes every session with it.

- `useAccountActions` pauses, reactivates and deletes the account. The API refuses to delete one with something pending, and says so.

### Paying

Unpaid orders (`useOrderPayment`), accepted quotes (`useQuotations`) and plans (`useSubscription`) open the payment provider with `openPaymentHandoff`, from `features/cart`. Closing the browser never means "paid": the API is asked afterwards.

---

## Security

The section of Settings has three switches:

| Switch | Hook | What it does |
|---|---|---|
| Two-step verification | `useTwoFactorAuth` | A setting of the account, the same one as on the web, which the gateway applies at sign-in. Turning it off makes the server forget every trusted phone |
| Fingerprint or face on this phone | `useTwoFactorAuth` | Trusts this phone, so that it confirms with biometrics instead of the code. Only while the first one is on |
| Lock the app | `useAppLockSetting` | Asks for the fingerprint or face to open the app. Only on this phone |

How they work inside is in [docs/authentication.md](../../../docs/authentication.md#two-step-verification-and-trusted-phones).

---

## Tests

They live in `features/profile/tests/` and mock the router, the API, the toasts, the store and the translations as needed.

```bash
npx jest features/profile
```
