# Authentication

This document covers how authentication works in the EKORU mobile app: the session and where it is kept, its renewal, two-step verification, the app lock, signing out, and the GraphQL operations used.

---

## Overview

Authentication is handled through three layers:

1. **Zustand store** (`store/useAuthStore.ts`) — holds the session in memory and exposes actions and selectors
2. **Expo Secure Store** — keeps the tokens and the seller encrypted on the device
3. **The gateway** — REST for signing in, codes and renewals (`api/auth/`); GraphQL for sign-up, the profile and the password (`graphql/auth/`)

---

## Auth Store

**File:** `store/useAuthStore.ts`

```
seller         — the signed-in Seller (null if nobody is)
token          — access token, a JWT
refreshToken   — spent and replaced on every renewal
isHydrated     — true once the stored session has been read on startup
appLockEnabled — whether this phone asks for the fingerprint or face to open the app
isLocked       — whether it is asking right now
```

### Actions

| Action                                             | Description |
| -------------------------------------------------- | ----------- |
| `setSession(token, seller, refreshToken?)`         | Keeps a new session, in memory and on the device. |
| `updateToken(token, refreshToken?)`                | Keeps the tokens of a renewal. |
| `refreshSeller(seller)`                            | Replaces the seller, after editing the profile or the preferences. |
| `updateProfileImage(url)`, `updateCoverImage(url)` | Change the photo or the cover. |
| `logout()`                                         | Clears the session from memory and from the device. `lib/apollo.ts` then empties the API cache, so the next account starts clean. Screens call `useSignOut` instead: see [Signing Out](#signing-out). |
| `hydrate()`                                        | On startup, restores the session; locked, if the app lock is on. |
| `setAppLock(enabled)`, `lock()`, `unlock()`        | See [App Lock](#app-lock). |

### Selectors

These are standalone hooks that subscribe to specific store slices:

| Selector                                     | Returns |
| -------------------------------------------- | ------- |
| `useIsAuthenticated()`                       | `boolean` — there is a seller and a token |
| `useSeller()`                                | `Seller \| null` |
| `useCurrentSellerId()`                       | `string \| null` |
| `useHasSellerType(...types)`                 | `boolean` — the seller is one of the given types |
| `usePersonProfile()`, `useBusinessProfile()` | the profile if it is of that kind, else `null` |
| `useDisplayName()`                           | their name, or their e-mail without one |

They are only about the signed-in seller. For any other one, `useProfileData(seller)` gives the name, photo, type and place ready to render.

---

## Session Persistence

The tokens and the seller are stored with `expo-secure-store`, which uses the device keychain (iOS) or Keystore (Android). The data is encrypted at rest and tied to the app bundle.

On startup, `app/_layout.tsx` calls `hydrate()` and keeps the splash screen up until `isHydrated` is true, so no screen renders before the session is known.

---

## Keeping the Account Up to Date

**Files:** `lib/refreshAccount.ts`, `features/auth/hooks/useAccountRefresh.ts`

The stored account is shown at once, and loaded again (`GET_ME`) when the app opens, when it comes back to the front and when the profile opens. The answer is dropped if the person signed out or edited their profile meanwhile; without a connection, the stored one stays.

---

## Signing In

**Files:** `features/auth/hooks/useLogin.ts`, `api/auth/login.ts`

1. The e-mail and password go to the gateway over REST, with the id of this phone if it is a trusted one.
2. With two-step verification on, the answer is a challenge instead of tokens (see below).
3. With the tokens in hand, the `Me` query loads the seller and `setSession` keeps it all.

A business can't sign in until EKORU approves it, so its sign-up ends by saying which address we will write to. A forgotten password is reset on the web: the app only asks for the e-mail with the link.

---

## Session Renewal

**File:** `api/auth/refresh.ts`

A 401 from the gateway renews the session once and retries the request. Only when the gateway refuses to renew it is the user signed out; without connection, or with the server down, the request fails and the session stays. Both clients do it: the GraphQL link (`lib/apollo.ts`) and axios (`api/client.ts`).

- The refresh token goes in the request body. Cookies don't work in React Native.
- The gateway rotates the refresh token on every renewal and refuses a used one, so the new one is saved with the access token.
- Only one renewal runs at a time. Requests that fail together wait on the same one instead of spending the token twice.
- It uses bare `fetch`, not the axios client, so a 401 there can't loop back into the interceptor that called it.

---

## Two-Step Verification and Trusted Phones

**Files:** `api/auth/login.ts`, `api/auth/twoFactor.ts`, `lib/trustedDevice.ts`, `features/profile/hooks/useTwoFactorAuth.ts`

With two-step verification on, a right password returns a challenge instead of tokens. The gateway keeps the challenge; the app only carries its token until a code or a trusted phone passes it.

- Enrolling a phone returns an id and a secret. The id is stored plainly and sent with every sign-in, so the gateway knows to offer biometrics first. No email is sent then until the app asks for one.
- The secret sits in the keychain behind the fingerprint or face, and reading it is what shows the prompt.
- The system throws the secret away when the phone's biometrics change, so someone who adds their own can't use it. The phone then has to enroll again.

---

## App Lock

**Files:** `features/auth/hooks/useAppLock.ts`, `features/auth/screens/AppLockScreen.tsx`, `features/profile/hooks/useAppLockSetting.ts`, `hooks/useBiometricAuth.ts`

Asks for the fingerprint or face to open the app when somebody is signed in. It is **off until the seller turns it on**, in Settings → Security. Don't mistake it for a trusted phone: that is a step of signing in, checked by the gateway; this only covers the screen of this phone.

- The app locks when it opens, and on coming back after a minute or more away. Shorter trips out, like the camera, don't lock it.
- `app/_layout.tsx` renders `AppLockScreen` over everything, open modals included. It asks right away, without waiting for a tap.
- When the fingerprint or face fails, the phone offers its own passcode.
- "Sign in with my password" signs out and opens the sign-in screen.
- Turning it on or off asks for the check too: to know that it will let them in, and that it is them who turns it off. The switch only shows on phones with a fingerprint or face enrolled.
- The choice belongs to the phone (`app_lock` in Secure Store), so it outlives signing out.

The text of iOS's Face ID permission is `faceIDPermission` in `app.json`, and serves this and the trusted phone. Changing it needs a new native build.

---

## Signing Out

**File:** `hooks/useSignOut.ts`

1. Asks the gateway to revoke the refresh token (`api/auth/logout.ts`, `POST /session/logout`), without waiting for the answer: with no connection, the person signs out all the same.
2. Calls `logout()`, which deletes the session from the phone.
3. Empties the cart.

If the session was being renewed at that moment, `api/auth/refresh.ts` drops the new tokens and revokes them.

---

## GraphQL Operations

### Registration

**File:** `graphql/auth/register.ts`

`REGISTER_PERSON` and `REGISTER_BUSINESS`, depending on the account type. Both only ask for the `id`: a person goes on to sign in, and a business waits for its approval.

### Profile & Security

**File:** `graphql/auth/profile.ts`

| Operation                                                | Purpose |
| -------------------------------------------------------- | ------- |
| `UPDATE_SELLER`                                          | Contact details and address |
| `UPDATE_PERSON_PROFILE`                                  | A person's profile (name, bio, birthday) |
| `UPDATE_BUSINESS_PROFILE`                                | A business's profile (name, tax ID, description, policies) |
| `UPDATE_SELLER_PREFERENCES`                              | E-mail notifications and two-step verification           |
| `UPDATE_PASSWORD`                                        | Changes the password, which closes every session: the app signs in again |
| `REQUEST_PASSWORD_RESET`                                 | E-mails the link that resets it, which opens the web |

### Me Query

**File:** `graphql/auth/login.ts`

Loads the seller who signs in, with the profile that belongs to its type. The updates above answer with the same fragments, so the store always gets the seller in one shape.

---

## Guest State

When nobody is signed in, the profile tab renders `GuestProfileScreen.tsx` instead of the user's profile. It shows what an account is for (points, environmental impact, exchanges, shops, community) and buttons to sign up or sign in.

---

## Auth Screen Flow

```
App start
  └─ hydrate() reads Secure Store
       ├─ Session found → restore it
       │     └─ app lock on? → AppLockScreen, until they prove who they are
       └─ No session → the app opens the same, as a guest
             └─ what needs an account → useRequireAuth() → (auth) stack
                   ├─ LoginScreen          — e-mail and password, then the code if it applies
                   ├─ RegisterScreen       — account type, details, security
                   └─ ForgotPasswordScreen — asks for the reset e-mail
```
