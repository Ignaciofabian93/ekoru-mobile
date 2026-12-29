# EKORU mobile backlog

> Updated 2026-12-29. The tickets of this app, in three parts: [Bugs](#bugs), [E2E testing](#e2e-testing) and [Pendings](#pendings).
> ✅ done · ⬜ to do. The next free id is MOB-78. What spans several repos stays in the shared backlog, `../BACKLOG.md`, and is named here by its id (MOB-7, WEB-15, TRX-15…).

| Priority | Meaning |
|---|---|
| **P0** | Blocks giving the app to real users or to the stores |
| **P1** | Needed for a credible first release |
| **P2** | Soon after the first release |
| **P3** | Later, or waiting on a decision outside this repo |
| **P4** | Nice to have, with no commitment |

---

# Bugs

None open. What was fixed outside the app is deployed (MOB-50).

| Done | ID | Pri | What was wrong | What it does now | Fixed in |
|---|---|---|---|---|---|
| ✅ | MOB-42 | P0 | Second-hand items couldn't be bought: the app put them in the cart, which the API refuses | "Solicitar compra" asks the seller, who answers in Mis tratos, as on the web. The cart is only for store products | App |
| ✅ | MOB-40 | P0 | Uploaded photos were saved with a broken address | They show. What was published from the app before needs its photos again | App |
| ✅ | MOB-10 | P0 | A bad signal could sign the user out | Only a refusal from the gateway does | App |
| ✅ | MOB-39 | P0 | The recycling map needed a Google Maps key, and could close the app without it | It draws with MapLibre and OpenFreeMap: no key and no cost | App, in the next build |
| ✅ | MOB-74 | P0 | When signing in failed, Sentry got the email and the password, inside the recording of the error | It gets what failed and where, never what was sent, tapped or searched | App |
| ✅ | MOB-43 | P1 | Mis tratos could only be opened from a notice, and many notices took whoever sells to the buyer's screen | It is in both menus with a count, and each notice opens the reader's side | App, services, transactions |
| ✅ | MOB-44 | P1 | A paused store product left its owner's list, on the web too, and couldn't go back on sale | Owners see all of theirs; everybody else, only what is on sale | Stores, services |
| ✅ | MOB-15 | P1 | It asked for the microphone, for drawing over other apps and for the location at all times | It asks for what it uses, and explains it in four languages | App, in the next build |
| ✅ | MOB-17 | P1 | Signing out left the session open on the server, and the cart full | It closes the session and empties the cart | App |
| ✅ | MOB-51 | P1 | Going back from the middle of publishing, registering or paying left the page and lost everything; with the menu open, it changed the page behind it | It goes back one step, or closes the menu | App |
| ✅ | MOB-52 | P1 | The recycling tab could wait 40 seconds for the location and then blame EKORU, and after two refusals "Intentar de nuevo" did nothing | It uses a recent position, waits little for a new one, and leads to the phone's settings | App |
| ✅ | MOB-56 | P1 | Photos left the phone at full size, with 15 seconds to arrive: several at once could fail on mobile data, and a connection the server had just closed lost them | They go out small, with a minute to arrive and a second try | App, in the next build |
| ✅ | MOB-57 | P1 | On Android, opening a dropdown or a section of the side menu ended in an error screen while developing | They open | App |
| ✅ | MOB-67 | P1 | A link that opened the app from closed could land on the home screen instead of its page, coming back from Mercado Pago included | It opens its page | App |
| ✅ | MOB-75 | P1 | On Android, the recording of an error showed the texts while the keyboard was open, chat messages included | Android doesn't record. Sentry's other way of hiding texts breaks the app's gradients | App |
| ✅ | MOB-45 | P2 | In a deal, reporting a problem told the other person it was cancelled; a seller could accept a request for something already sold; missing the deadline cost a strike without a word | Each case has its own notice, and a request is checked again before it is accepted | Transactions, users |
| ✅ | MOB-46 | P2 | An account with a deal under way could be deleted | The deal counts as pending, like an order or a booking | Users |
| ✅ | MOB-47 | P2 | A store product stayed as "low stock" after restocking it | It follows the stock | Stores |
| ✅ | MOB-48 | P2 | Deleting a service with bookings failed without saying why, and emptying its description did nothing | It says why, and offers to move it to drafts; the text is emptied | Services |
| ✅ | MOB-22 | P2 | Past the 50 sellers with the most items, business cards showed no count, or only part of it | The count is always the full one | App, stores, services |
| ✅ | MOB-25 | P2 | Points and level only changed after signing in again | They refresh when the app or the profile opens | App |
| ✅ | MOB-26 | P2 | A payment approved after 90 seconds stayed as pending | It asks again when coming back to the app, and has a button to check | App |
| ✅ | MOB-41 | P2 | Social links filled in on the app never showed: the switch was only on the web | Configuración has it, and the one of the address | App |
| ✅ | MOB-27 | P2 | The guest profile announced the blog and the community, which aren't open | It announces what there is | App |
| ✅ | MOB-21 | P2 | Categories without a name in Portuguese | Only on staging, which has an older catalog. Loading `../catalogs` there fixes it; production has every name | — |
| ✅ | MOB-53 | P2 | With the app or the web in a language other than the country's, search found nothing | Without results in that language, it looks in all of them | Search |
| ✅ | MOB-55 | P2 | Prices and figures were written the Chilean way in every language: in English, "$9.990" reads as nine dollars | They follow the reader's language, as on the web: "CLP 9,990" | App |
| ✅ | MOB-58 | P2 | The keyboard covered the filters, and the list of a dropdown could open behind it or off the screen. Searching in it needed the accents | Both stay in sight, and accents don't matter | App |
| ✅ | MOB-59 | P2 | Messages that arrived with another screen in front were marked as read | Only the ones on screen are | App |
| ✅ | MOB-60 | P2 | The list of notices didn't show the new ones until it was pulled down | It updates each time it is opened | App |
| ✅ | MOB-61 | P2 | When something failed, some texts were technical or in English, such as "Network request failed" | They are always in the reader's language | App |
| ✅ | MOB-62 | P2 | Each new try to pay made another order, with another notice to the store | It pays the order already made | App |
| ✅ | MOB-68 | P2 | Since the styles moved to Tailwind, cards, menus and buttons had no shadow on Android | It shows again | App |
| ✅ | MOB-69 | P2 | On Android 15, a text that fits by a hair lost its last word: "Your cart is empty" read "Your cart is" | It shows whole | App, in the next build |
| ✅ | MOB-70 | P2 | On Android, with the phone in Spanish and the app in English, prices were still written as "$9.990" | They follow the language of the app, not the one of the phone | App |
| ✅ | MOB-54 | P3 | Leaving a form while it was saving went back twice | It goes back once | App |
| ✅ | MOB-34 | P3 | Search only found listings from Chile | It uses the country the person explores, or the one of their account | App |
| ✅ | MOB-49 | P3 | Long texts were cut when opening them to edit, and decimals had a dot | They stay whole, and decimals follow the language | App |
| ✅ | MOB-63 | P3 | The steps of a form opened halfway down, a missing field off the screen made "Continuar" look dead, and the review of a payment had a gap | Each step starts at the top, a notice says that fields are missing, and the gap shows how it is paid | App |
| ✅ | MOB-64 | P3 | A message sent while reading older ones stayed out of sight | The chat goes to it | App |
| ✅ | MOB-65 | P3 | After a failed attempt, screen readers announced the button as "busy" instead of by its name | They say its name | App |
| ✅ | MOB-71 | P3 | With the phone's text enlarged, some buttons, titles and tabs were cut, and so was the home slide | They grow with it, and buttons go one under the other | App |
| ✅ | MOB-72 | P3 | On the lock screen the clock couldn't be read, and phones that ask for the fingerprint showed a face | The clock reads well, and the icon is the one of what it asks for | App |
| ✅ | MOB-73 | P3 | Without a connection, a page that couldn't load said the problem was on our side | It suggests checking the connection | App |
| ✅ | MOB-76 | P3 | The app asked the server for new messages, notices and deals every minute, also for a visitor | Only when there is an account | App |
| ✅ | MOB-38 | P4 | The README linked to a license that doesn't exist | It says the code is private | App |

Seen on the web, in ekoru-web-app, and not touched:

- A store that taps "Nueva orden" lands on Mis compras, the other half of MOB-43 (`features/notifications/lib/notificationHref.ts`).
- Each new try to pay makes another order, as in MOB-62 (`features/cart/hooks/useCheckout.ts`).
- Without a connection, recovering a password or applying again as a business shows the browser's own text, as in MOB-61 (`useForgotPassword.ts`, `useResetPassword.ts` and `useReapplyBusiness.ts`, in `features/auth/hooks`).
- Searching in a dropdown needs the accents, as in MOB-58 (`components/Primitives/Select/Select.tsx`).

---

# E2E testing

On 2026-12-23 the app ran on an Android emulator, with its new native packages and again with Expo SDK 58, that time also as a release build: as a guest on staging, and signed in as a made-up person and a made-up store, against made-up data on this computer. Nothing has been tried on a phone or with a real account yet.

| Done | ID | Ticket | Pri | Waits on |
|---|---|---|---|---|
| ⬜ | MOB-8 | Make a build with the new native packages | P0 | A connected phone; for EAS, a sign-in |
| ⬜ | MOB-9 | Go through the app on a phone | P0 | MOB-8 |
| ⬜ | MOB-7 | Payments, quotes and two-step sign-in, listed in `../BACKLOG.md` | P1 | MOB-8 |
| ⬜ | MOB-37 | Screen reader and large text | P2 | MOB-8 |

### MOB-8 · Make a build with the new native packages

The app moved to Expo SDK 58 (MOB-36), and every native package with it, so an app built before that doesn't open this code.

On this computer:

1. ✅ Make the `android/` folder again, with `npx expo prebuild --platform android`.
2. ✅ Build it. It is in `android/app/build/outputs/apk/debug/app-debug.apk`, for phones and emulators, and only a native change asks for another one. The one of 2026-12-28 has the new keyboard mode (MOB-66).
3. ⬜ With the phone connected, install it over the one it has: `npx expo run:android --no-bundler --binary android/app/build/outputs/apk/debug/app-debug.apk`. Then `npm run local-android-staging`, as always.

With EAS, for a build that works without the computer. The commands, one by one, are in [expo.md](expo.md):

1. ⬜ Deploy staging first (MOB-77): EAS checks every query against it, and stops if one is missing.
2. ⬜ `eas login`, and check that `eas env:list` has `SENTRY_AUTH_TOKEN`: locally it comes from `.env.local`, which isn't uploaded.
3. ⬜ `eas build --profile preview --platform android`.

The new app is `cl.ekoru.app`, so it installs next to the old `com.ignaciofabian93.EKORU`. Uninstall that one: both open `ekoru://` links.

### MOB-9 · Go through the app on a phone

It takes four accounts on staging: two people, a store with Mercado Pago connected and a service business. ✅ marks what already worked on the emulator. The screens behind most of the other lines were seen there too, but with made-up data: what is left to prove is the real server and a real phone.

**Session**

- ⬜ Permissions are asked in the phone's language, and none is for the microphone.
- ⬜ In airplane mode 15 minutes after the last use, the app shows a connection error; back online, it works without signing in.
- ✅ Signing out works without a connection, and empties the cart.
- ✅ With the app lock on, coming back asks for the fingerprint, and lets the person in.
- ⬜ The same with the face, on a phone without a fingerprint reader.
- ⬜ The bell counts a new notice within 30 seconds, and opens the list.

**Second-hand items, between two people**

- ⬜ "Solicitar compra" on an item. The other person sees a count next to Mis tratos, and accepts.
- ⬜ Both confirm the hand-over, one of them with a photo. The points change in the profile without signing in again.
- ⬜ "Intercambiar" offers one of theirs, and says who adds cash.
- ⬜ "Tengo un problema", then "Pedir ayuda a EKORU": the other person is told the deal is under review.

**Stores and payments**

- ⬜ A store product goes from the cart to Mercado Pago and back to the confirmation, with the app lock on and off.
- ⬜ Leaving Mercado Pago halfway shows the payment as pending, and "Revisar otra vez" updates it.
- ⬜ The store taps the notice of the order and lands on Mis ventas.
- ⬜ Buying a plan comes back to the plan screen, with the new plan.

**Publishing**

- ⬜ A person publishes with photos from the gallery and the camera, edits, moves to drafts, publishes again and deletes.
- ⬜ A store publishes a product. Moved to drafts, it stays in its list and can go back on sale.
- ⬜ A service business publishes a service, and changes its price.
- ⬜ The profile and cover photos show after uploading them.

**Pages**

- ✅ The recycling tab draws the map with its points, and a tap opens one.
- ✅ With the location refused, "Intentar de nuevo" opens the phone's settings, and the map loads on coming back.
- ⬜ In "Filtros", a category of each catalog and the search are ordered by name and by price, and going to the next page repeats nothing (MOB-77).
- ⬜ A review can be written from a delivered order and from a finished booking, and shows on the page of the item.
- ⬜ "Reportar publicación" and "Reportar cuenta" arrive in the panel, under Reportes.
- ⬜ The environmental impact shows the year month by month, and the business cards how many "publicaciones" they have.
- ⬜ The website and social links of a seller open.
- ✅ `adb shell am start -a android.intent.action.VIEW -d "https://app.ekoru.cl/es-CL/product/ID" cl.ekoru.app` opens that product (MOB-33).

**Account**, with a throwaway one

- ⬜ "Desactivar cuenta" hides its listings, and "Reactivar cuenta" brings them back.
- ⬜ "Mostrar mis redes sociales" shows and hides them on its page.
- ⬜ "Eliminar cuenta" signs out, and the account can't sign in again.

**Everywhere**

- ⬜ Buttons react to touch, and no screen has a collapsed or empty block. The ones that need no account are fine.
- ⬜ The floating tab bar blurs what passes behind it (almost white before Android 12), and the end of the profile, signed in, scrolls clear of it. On an iPhone too: it was only seen on Android.
- ✅ Back closes the menu, and goes back one step when publishing.
- ⬜ While writing in a chat, the name of the other person stays in sight, and the keyboard covers no field of a form (MOB-66). With the phone's own keyboard: the emulator only has Google's.
- ✅ In English, French and Portuguese, no label is blank or cut.
- ⬜ On an iPhone, the recording of an error in Sentry shows no readable text or photo (MOB-20).

### MOB-37 · Screen reader and large text

- ✅ Labels, roles and touch sizes, checked in the code.
- ⬜ Search, item, cart and payment with TalkBack, and with VoiceOver on an iPhone.
- ✅ The same path with the text at 200 %, on Android.
- ⬜ And on an iPhone.

---

# Pendings

| Done | ID | Ticket | Pri | Waits on |
|---|---|---|---|---|
| ⬜ | MOB-12 | Decide how plans are sold inside the app | P0 | A business decision |
| ⬜ | MOB-77 | Deploy what ordering the lists needs | P0 | |
| ⬜ | MOB-14 | Fill in the store settings | P1 | An Apple developer account |
| ⬜ | MOB-19 | Correct what the plans promise | P1 | A business decision |
| ⬜ | MOB-20 | Declare what Sentry records | P1 | WEB-15 |
| ⬜ | MOB-33 | Open EKORU links in the app | P3 | MOB-14, and two files on the web |
| ⬜ | MOB-28 | Home delivery | P3 | On hold for a few months |
| ⬜ | MOB-29 | Open the community | P3 | A decision to launch it |
| ⬜ | MOB-30 | Open the blog | P3 | A decision to launch it |
| ✅ | MOB-11 | Pause and delete the account from the app | P0 | |
| ✅ | MOB-50 | Deploy what changed in the other repos | P0 | |
| ✅ | MOB-13 | Alerts inside the app, without push | P1 | |
| ✅ | MOB-16 | Edit, pause and delete my listings | P1 | |
| ✅ | MOB-18 | Report a listing or an account, with a queue in the panel | P1 | |
| ✅ | MOB-23 | Read and write reviews | P2 | |
| ✅ | MOB-24 | Propose a swap, and report a problem with a deal | P2 | |
| ✅ | MOB-31 | Publish and manage store products and services | P3 | |
| ✅ | MOB-32 | Complete the seller page and the service page | P3 | |
| ✅ | MOB-35 | Environmental impact month by month | P4 | |
| ✅ | MOB-36 | Upgrade Expo, from SDK 54 to 58 | P4 | |
| ✅ | MOB-66 | Keep the name in sight while writing in a chat | P4 | |

Two decisions behind the finished ones: there is no push, so with the app closed only e-mails arrive (MOB-13); and connecting Mercado Pago stays on the web (MOB-31).

### MOB-50 · Deploy what changed in the other repos

Written on 2026-12-23, and deployed by 2026-12-28. With it, the business cards show their count, "Reportar" arrives, the impact has its months, a paused store product stays in its owner's list, and a search without results in the reader's language also looks in the others.

| Repo | What changed |
|---|---|
| `../prisma` (ekoru-database) | Two migrations: the notice of a deal under review, and the table of reports. The repo ignores `migrations/`, so they exist only on this computer |
| ekoru-users | That notice and its e-mail, and deals as pending when closing an account |
| ekoru-transactions | Reports, the checks and notices of a deal, and the link of a paid quote |
| ekoru-stores, ekoru-services | Counts by seller, the owner's list, low stock, deleting a service, and the links of bookings and quotes |
| ekoru-marketplace | Impact by month, and the name of the category saved with it |
| ekoru-search | Without results in the reader's language, it looks in all of them |
| ekoru-admin-panel | The page Reportes |

1. ✅ On staging, from the parent folder and through the 5433 tunnel: `npm run prisma:migrate:staging`, then `npm run db-roles:apply`. Without the second one, reports fail.
2. ✅ Push ekoru-users first, then transactions, stores, services, marketplace and search. Once they answer, restart the gateway, and push the panel.
3. ✅ **Check:** `npm run check:graphql`, here, says 0 invalid. It did on 2026-12-28, against staging.
4. ✅ In production, in the same order: `npm run prisma:migrate:deploy`, `npm run db-roles:apply:prod`, and the deploys.

### MOB-77 · Deploy what ordering the lists needs

Written on 2026-12-29: every list, and the search, can be ordered by name and by price from its filters. Second-hand and store products already work with the APIs of today. Until the rest is deployed, the categories of services don't open, and the search fails when ordered by name.

| Repo | What changed |
|---|---|
| ekoru-services | The services of a category take an order; without one, the newest come first |
| ekoru-search | The order by name, and prices with the offer, as the cards show them, both to order and to filter. Its index updates itself in the first 5 minutes |
| ekoru-marketplace, ekoru-stores | What costs the same no longer repeats from one page to the next |

1. ⬜ On staging: push the four, and once they answer, restart the gateway.
2. ⬜ **Check:** `npm run check:graphql`, here, says 0 invalid. Until then, a build in the cloud stops there.
3. ⬜ The same in production, before anybody gets the app.

### MOB-12 · Decide how plans are sold inside the app

Plans are paid with Mercado Pago. The stores usually require their own payment system for digital subscriptions, and can reject the app. Physical products and services aren't affected.

1. ⬜ Read the current rules of both stores for a personal plan and for a business plan.
2. ⬜ Choose: store billing, selling plans only on the web, or showing the plan without a way to pay.
3. ⬜ Apply it in `SubscriptionScreen`.

### MOB-14 · Fill in the store settings

It is a P0 if the iPhone version launches together with Android.

- ✅ Keep `google-service-account.json`, the key used to submit to Google Play, out of git.
- ⬜ Add `ios.bundleIdentifier` to `app.json`.
- ⬜ Replace `YOUR_APPLE_ID`, `YOUR_ASC_APP_ID` and `YOUR_APPLE_TEAM_ID` in `eas.json`.

**Check:** `eas submit` uploads a build to internal testing in each store.

### MOB-19 · Correct what the plans promise

The plan texts live in the database. Some promise free or discounted shipping, which doesn't exist yet, and the free personal plan says unlimited listings where the web's list says 5.

1. ⬜ Agree on the real benefits.
2. ⬜ Correct them from the panel, translations included: production has none, and the app falls back to its own names.

**Check:** the app and the web show the same benefits.

### MOB-20 · Declare what Sentry records

- ✅ Send no personal data (MOB-74).
- ✅ Record only on an iPhone, only around an error, and with every text and image hidden. On Android, Sentry misses the texts while the keyboard is open, still in its version 8.41 (MOB-75).
- ⬜ Decide whether to record on Android too. It missed them because the screen slid with the keyboard, and since MOB-66 it no longer does. Look at a recording before turning it on.
- ⬜ Declare it in the privacy notice (WEB-15) and in the data forms of both stores.

### MOB-33 · Open EKORU links in the app

- ✅ The app takes the links of items and sellers of `app.ekoru.cl`.
- ⬜ Publish the two files that let phones trust it. They are ready to fill in in [docs/eas-build.md](docs/eas-build.md#links-to-ekoru): one takes the signature of the build, the other the Apple team.

**Check:** a product link received by message opens that product in the app.

### MOB-28 · Home delivery

On hold since 2026-12-23, to be taken up again in a few months. Until then it shows as "Próximamente", behind the `homeDelivery` and `courierShipping` switches of `constants/features.ts`.

- ⬜ `homeDelivery` works end to end at a provisional flat rate of $3.990, kept in the app and in ekoru-transactions. Agree on the real one before turning it on.
- ⬜ `courierShipping` needs quotes first (TRX-15 and WEB-21).

### MOB-29 · Open the community

Categories, events and reservations are built and switched off. Missing: creating events, taking attendance and reporting an event (the API has `reportCommunityEvent`).

### MOB-30 · Open the blog

Topics and posts are built and switched off. Posts show as plain text: add headings, lists, links and images.

### MOB-66 · Keep the name in sight while writing in a chat

- ✅ On Android the screen no longer slides up with the keyboard: it shrinks to stay above it, in every form (`softwareKeyboardLayoutMode` is now `resize`).
- ✅ While writing in a chat, the logo and the search make room, and the name stays at the top. Without that, on a small phone the keyboard covered half of the text box.
- ✅ The search of the header opens the keyboard over the page, without moving it.

Tried on the emulator, down to a 360×640 screen and up to a text at 200 %. It needs a new build (MOB-8); on a phone, it is in the list of MOB-9.
