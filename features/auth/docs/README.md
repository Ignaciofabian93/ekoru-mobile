# Auth Feature

Sign-in, sign-up, password recovery and the app lock. How the session is kept, renewed and ended is in [docs/authentication.md](../../../docs/authentication.md); this covers what is inside the feature.

```
features/auth/
├── docs/              ← you are here
├── hooks/
│   ├── useAppLock.ts
│   ├── useForgotPassword.ts
│   ├── useLogin.ts
│   └── useRegister.ts
├── i18n/              ← namespace "auth", one JSON per locale
├── screens/
│   ├── AppLockScreen.tsx
│   ├── ForgotPasswordScreen.tsx
│   ├── LoginScreen.tsx
│   └── RegisterScreen.tsx
├── tests/
├── ui/
│   ├── AuthLayout.tsx        ← what the screens share: logo, card and links
│   ├── ForgotPasswordForm.tsx
│   ├── LoginCodeForm.tsx     ← the e-mailed code of two-step verification
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── register/             ← one file per step of the sign-up
└── utils/
    └── registerErrors.ts     ← what is missing or wrong in each step
```

---

## Flows

### Sign-in — `useLogin`

1. `Login` (REST) sends the e-mail and password. The answer is the tokens, or a challenge when two-step verification is on.
2. With a challenge, a trusted phone answers with the fingerprint or face; if it can't, `LoginCodeForm` asks for the e-mailed code.
3. `GET_ME` loads the seller. The token goes in its headers, because the store has none until the next step.
4. `setSession` keeps it all, and the screen that asked to sign in comes back.

Wrong codes count toward the account's limit of 8 attempts, and a challenge that has expired starts over from the password.

### Sign-up — `useRegister`

1. `accountType`: Person, Startup or Company.
2. `details`: names and e-mail; for a business, also what it does and a message for EKORU's review.
3. `security`: the password, and the terms. The API refuses a version that is no longer in force, so the current one is asked for first.

A person goes on to sign in. A business can't until EKORU approves it, so the form ends by saying which address we will write to.

### Password recovery — `useForgotPassword`

Asks for the e-mail with the link, which opens the web. The answer is the same whether the address has an account or not.

### App lock — `useAppLock`

Tells the root layout whether to cover the app with `AppLockScreen`.

---

## Tests

They live in `features/auth/tests/` and mock the router, the API, the toasts and the translations, which return their key.

```bash
npx jest features/auth
```
