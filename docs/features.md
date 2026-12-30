# Features

A high-level summary of all features in the EKORU mobile app. The app is a marketplace platform focused on sustainability, enabling sellers (individuals and businesses) to buy, sell, and track their environmental impact.

What each one still lacks compared with the web is in [HOMOLOGATION.md](HOMOLOGATION.md#9-features--status).

---

## Feature Map

```
features/
├── auth/          — Sign-in, sign-up, password recovery and app lock
├── home/          — What is around, and highlights of each catalog
├── marketplace/   — Second-hand products, from person to person
├── stores/        — Store products
├── services/      — Services, with bookings and quotes
├── seller/        — The public page of a person, store or provider
├── search/        — The three catalogs at once
├── cart/          — Cart, checkout and payment result
├── deals/         — Agreements between people, face to face
├── chat/          — Messages about an item
├── profile/       — The account and everything in it
├── publish/       — Listing what one sells, and changing it
├── reviews/       — What buyers and clients thought
├── recycle/       — Map of recycling points
├── notifications/ — The list; the bell is in the header
├── legal/         — Terms and their acceptance
├── contact/       — Contact form, and reports of listings and accounts
├── tracking/      — Anonymous counts of what is viewed
├── community/     — Events and reservations (switched off)
└── blog/          — Articles (switched off)
```

---

## Auth

- **LoginScreen** — E-mail and password. With two-step verification on, then an e-mailed code, or the fingerprint or face on a trusted phone.
- **RegisterScreen** — Three steps: type of account (Person, Startup, Company), details, and security with the terms. A person can sign in right away; a business waits for EKORU's approval.
- **ForgotPasswordScreen** — E-mails a link that resets the password on the web.
- **AppLockScreen** — Asks for the fingerprint or face to open the app, for those who turn it on.

How the session works is in [authentication.md](authentication.md).

---

## Profile

| Screen | Description |
|---|---|
| `ProfileScreen` | Cover, photo, type, level, points, plan and address, and the menu to everything below. The menu depends on the account: only stores have sales, only providers the bookings and quotes they receive, and only businesses the payments |
| `GuestProfileScreen` | The same tab for somebody who isn't signed in: what an account is for, and buttons to sign up or sign in |
| `EditProfileScreen` | Contact details and address, plus the fields of a person or of a business |
| `ChangePasswordScreen` | Current password, new one and its confirmation, with a strength meter |
| `MyListingsScreen` | What one has published, active, in drafts or sold, to edit, pause, publish again or delete: second-hand products for a person, store products and services for a business |
| `OrderHistoryScreen` | Purchases with their status, to pay the ones left unpaid and review what was delivered |
| `SalesScreen` | The orders a business receives, by status, with the month's figures. It marks them as delivered |
| `BookingsScreen` | Bookings made and received, to confirm, complete, cancel, review or write to the other person |
| `QuotationsScreen` | Quotes asked for, to accept and pay, and received, to answer |
| `PayoutSetupScreen` | Whether the business has Mercado Pago connected, which is done on the web |
| `FavoritesScreen` | Liked products, store products and services |
| `EnvironmentalImpactScreen` | CO₂ and water saved each year, month by month, what that is like, and the categories and items that saved the most |
| `SubscriptionScreen` | The plan in force and until when, and the ones on offer, for each number of months on sale |
| `SettingsScreen` | Notifications, privacy (social links and address), security (two-step verification and app lock), language, the account itself (pause, reactivate or delete it), and about |

---

## Home

- **HomeScreen** — A carousel to each section, what there is around (once they share where they are), and rails of second-hand products, stores, store products and service providers.

---

## Marketplace, Stores and Services

The three catalogs work alike: a page with everything, one per category, with its order, filters and pages, and one per item. The newest come first, or they are ordered by name or by price, from the filters.

- **ProductScreen** — A second-hand product: photos, condition, what buying it saves, its seller, and buttons to ask to buy it or to swap it (see [Deals](#deals)). There is one of each.
- **StoreProductScreen** — A store's product, with its stock, how many to add to the cart, its materials, its offer and its reviews. While the store hasn't connected its payments, buyers can only write to it.
- **ServiceScreen** — A service, priced by the hour, by package, fixed or by quote; it is booked or a quote is asked for. Below, the provider's packages that include it, their answers to frequent questions and the reviews.
- **StorePartnersScreen** and **ServicePartnersScreen** — Every store, or every service provider, with what it does and where it is; a tap opens its page. The side menu leads there, over the categories of each section.
- **SellerScreen** — A person, a store or a provider: how much they list, in how many categories and since when, with a tab for their listings and another for their details, links, policies, services and opening hours.

Each item opens with its photos, to go through by swiping, and leads to its seller's page. Its own seller can edit it from there, but not buy it. Anybody else can open a chat with the seller, or report the listing or the account. A paused item can be seen but not bought.

A link of the web to any of them opens the app: [eas-build.md](eas-build.md#links-to-ekoru).

---

## Cart

- Only store products go in it: second-hand ones are agreed between the two people (see [Deals](#deals))
- Lines are grouped by store, and each group is ordered and paid on its own
- Each line goes up to its stock
- It is kept on the phone, so it survives closing the app

**CheckoutScreen** has three steps: how to receive it, how to pay, and a review. The payment opens Mercado Pago in the browser, and **OrderConfirmationScreen** asks the API until it settles, and again when coming back to the app.

Today orders are picked up at the store. Home delivery and courier are listed as "Próximamente" until there is a delivery partner (see [Switched Off](#switched-off)).

---

## Deals

Agreements between two people about a second-hand product, face to face: a purchase in cash, or a swap, with cash when the prices are far apart.

- **DealsScreen** — A tab for what one buys and another for what one sells; it opens the one where something waits. Whoever sells accepts or declines; then both confirm the hand-over: whoever gets an item sends its photo, and whoever gets cash says so.
- **ProposeExchangeScreen** — Offers one of one's own products for another person's.
- **DealProblemScreen** — Cancels an accepted deal, or asks EKORU to look into it.

---

## Chat

Conversations about an item, started from its page, a deal or a booking. The API hides e-mails, phone numbers and messaging links until the two have an accepted exchange, a paid order or a booking together. Either side can block or report the other.

---

## Publish

- **PublishScreen** — For a person, how it works and the button to start. For a business, what it can publish: store products, services or both.
- **CreateListingScreen** — One step at a time: photos, details, category, price and what is particular to each type.
- **EditListingScreen** — The same fields on one screen, to change something already published.

The steps and fields of each type are in `features/publish/forms/`.

---

## Recycle

- **RecycleMapScreen** — Recycling points around, from OpenStreetMap, on a map drawn with MapLibre and the free tiles of OpenFreeMap. A tap on one shows who runs it, its hours and the materials it takes.

---

## Reviews

Stars and comments about store products and services, on their pages. Only whoever got a delivered order or a finished booking can write one, from **OrderHistoryScreen** or **BookingsScreen**.

---

## Reports

- **ReportScreen** — From the page of an item or a seller: what is wrong with it, and the details. EKORU answers them in the panel, under Reportes.

---

## Notifications

- **NotificationsScreen** — What happened with orders, deals, quotes, bookings and messages. A tap opens the screen it is about, on the side of whoever reads it: a store lands on its sales, and a buyer on their purchases.
- **Bell** — In the header of the tabs, with how many are unread. It asks every 30 seconds, like the web; there is no push.

---

## Switched Off

Finished, and waiting for a decision. The switches are in `constants/features.ts`; what they turn off shows as "Próximamente" or stays hidden.

| Switch | What comes back | Before turning it on |
|---|---|---|
| `community` | Events by category, with online or in-person places to reserve | — |
| `blog` | Articles by topic | — |
| `homeDelivery` | Home delivery in checkout with its address form, the "shipped" step of sales, the shipping policy of a business, and the delivery tags of a listing | A delivery partner, and the real rate: both the app and `ekoru-transactions` charge a provisional $3.990 |
| `courierShipping` | The courier option in checkout | Quotes in `ekoru-transactions`, which rejects these orders today |

---

## Seller Account Types

Each type has a profile shape of its own:

| Type | Profile Fields |
|---|---|
| `PERSON` | firstName, lastName, displayName, bio, birthday, allowExchanges |
| `STARTUP`, `COMPANY` | businessName, description, businessType (`RETAIL`, `SERVICES` or `MIXED`), legalBusinessName, taxId, businessStartDate, legalRepresentative, legalRepresentativeTaxId, returnPolicy, shippingPolicy; and for providers serviceArea, yearsOfExperience, travelRadius |

---

## Seller Levels

Sellers earn points through activity, and their points decide their level. Both come from the API with the signed-in seller, who is loaded again when the app opens or comes back to the front, and when the profile opens (`lib/refreshAccount.ts`).

---

## Subscription Plans

| Plan | Who can take it |
|---|---|
| `FREEMIUM` | Everybody; the free one, and the default |
| `STARTUP` | Businesses |
| `BASIC` | Everybody |
| `ADVANCED` | Everybody |
| `EXPERT` | Businesses |

Names, prices, lengths and what each includes come from the API, by country (`graphql/subscription/`). A plan is paid once for a number of months, isn't refunded, and never renews by itself: when it ends, the seller is back on the free one.

While a paid plan runs, `getPlanChange` (`features/profile/utils/plans.ts`) follows the server's rules:

| Plan | What the seller can do |
|---|---|
| The same one | Add more months, which start when the paid ones end |
| A higher one | Move to it today; what is left of the current one is added as days |
| A lower one, or the free one | Nothing until the current one ends: the server rejects it |

The app shows the change once the end date of the plan moves, not when the browser closes.
