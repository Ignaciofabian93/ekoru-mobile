# ekoru-mobile

<div align="center">
  <p><strong>React Native mobile app for Ekoru — Chile's sustainable marketplace</strong></p>

[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue.svg)](https://www.typescriptlang.org/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020.svg)](https://expo.dev/)
[![GraphQL](https://img.shields.io/badge/GraphQL-Apollo%20Client-E10098.svg)](https://www.apollographql.com/)

</div>

---

## Overview

Mobile client for the [Ekoru](https://ekoru.cl) platform — a sustainable marketplace where users can buy, sell and exchange second-hand and recycled products, tracking the environmental impact of every transaction.

This app connects to Ekoru's GraphQL Federation backend built with NestJS microservices, sharing the same design language as the web platform through shared design tokens with [`ekoru-ui`](https://github.com/your-org/ekoru-ui).

---

## Tech Stack

| Layer            | Technology                          |
| ---------------- | ----------------------------------- |
| Framework        | React Native + Expo SDK 58          |
| Language         | TypeScript (strict)                 |
| Data fetching    | Apollo Client 4 + GraphQL           |
| Navigation       | Expo Router (file-based)            |
| Styling          | NativeWind (Tailwind for RN)        |
| State management | Apollo cache + Zustand              |
| Auth             | JWT via Apollo auth link            |
| Maps             | MapLibre + OpenFreeMap              |
| Testing          | Jest + React Native Testing Library |

---

## Architecture

```
ekoru-mobile/
├── app/                 # Expo Router — thin route files that render a feature's screen
├── features/<name>/     # screens/, ui/, hooks/, i18n/ and constants/ of one feature
├── components/          # Shared by several features
│   ├── Primitives/      # Button, Chip, Input, Avatar…
│   ├── Patterns/        # PageHero, SectionCard, ListRow…
│   ├── Cards/           # Product, business and record cards
│   ├── Overlays/        # Modal, BottomSheet, PhotoViewer…
│   ├── Feedback/        # Loading, EmptyState, Toast…
│   ├── Navigation/      # Header, tab bar, drawer
│   └── Layout/          # Containers and measures every screen shares
├── design/              # Tokens, gradients and the classes of each variant
├── hooks/               # Hooks shared by several features
├── store/               # Zustand stores: session, cart, locations
├── utils/               # Pure helpers: formats, routes, seller, images
├── lib/                 # Apollo, storage, logger, toasts
├── api/                 # REST calls
├── graphql/             # Queries, mutations and fragments
├── i18n/                # Six locales and their setup
├── plugins/             # Changes to the native projects, which are generated
└── types/               # Shared TypeScript types
```

The rules behind it are in [docs/HOMOLOGATION.md](docs/HOMOLOGATION.md).
What is left to do is in [BACKLOG.md](BACKLOG.md).

---

## Getting Started

### Prerequisites

- Node.js 22.13+
- iOS: Xcode 26.4+ / macOS
- Android: Android Studio + emulator, or a physical device

The app has native modules that Expo Go doesn't include, so it runs in a build of its own: `npm run android` or `npm run ios` make it.

### Installation

```bash
# Clone the repo
git clone https://github.com/your-org/ekoru-mobile.git
cd ekoru-mobile

# Install dependencies
npm install
```

### Environment Variables

```env
# .env.local
EXPO_PUBLIC_ENVIRONMENT=staging
```

The only one the app reads: `development` (by default) and `staging` use the staging API, and `production` the real one. The addresses are in `config/endpoints.ts`.

### Running the App

```bash
# Build and run on Android or iOS
npm run android
npm run ios

# Start the dev server, with a build already installed
npm start
```

---

## GraphQL

This app connects to Ekoru's Apollo Federation gateway which composes the following subgraphs:

| Subgraph         | Responsibility                                                    |
| ---------------- | ----------------------------------------------------------------- |
| `users`          | Accounts, sessions, profiles, plans, points, notices, legal texts |
| `marketplace`    | Second-hand listings, their categories and environmental impact   |
| `stores`         | Store products, their categories and reviews                      |
| `services`       | Services, quotations, bookings and their reviews                  |
| `transactions`   | Orders, payments, deals between people, chat and reports          |
| `search`         | Search across the three catalogs                                  |
| `blog-community` | Posts and events, switched off in the app                         |

## Scripts

```bash
npm test                # Tests
npm run lint            # ESLint
npm run typecheck       # TypeScript
npm run check:graphql   # Every operation, against the staging API
npm run check           # All of the above
```

---

## Related Repos

[`ekoru-web`](https://github.com/Ignaciofabian93/app) | Next.js web marketplace

---

## Contributing

This is a private project. For questions or contributions, contact the Ekoru engineering team.

---

## License

Private: all rights reserved.
