# Buyyst

Mobile-first shop for Ghana: available and pre-order products, Paystack payments, delivery or pickup.

## Run it

Needs Node 22.18 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # types, lint, tests, production build
```

## Layout

| Path | Contents |
|---|---|
| `app/` | Routes (`app/admin/` is the staff area) |
| `features/` | Each area's forms, actions and rules; orders and stock are in `features/orders/service.ts` |
| `lib/` | Shared code; `types.ts` describes every document, `roles.ts` every permission |
| `firestore.rules` | Refuses all browser access to the database |
| `tests/` | Rules and validation, run against an in-memory stand-in for Firestore |

## Firebase setup

1. Create a Firebase project used only by this shop.
2. Authentication > Sign-in method: turn on **Email/Password**.
3. Firestore Database: create it (production mode).
4. Copy `.env.example` to `.env.local` and fill in the web API key and the service account.
5. Lock the database and add the launch banners:

```bash
npm run setup
```

6. Register on the site, sign in once, then make that account the Super Admin:

```bash
npm run setup -- --super-admin you@example.com
```

Before launch, in the console: Authentication > Settings, add the live domain to **Authorised domains**; Templates, set the sender name; and consider a password policy.

## Payments

Only Paystack **test** keys (`sk_test_…`) work unless `PAYSTACK_LIVE=true` is set. Once deployed, set the webhook URL in Paystack to `<site>/api/webhooks/paystack`.

## Notifications

Order updates appear in the customer's account, with a sound and a pop-up while the site is open (checked every 30 seconds). No order emails are sent. The only emails are Firebase's password reset and change-of-address links.

## Security model

- The browser never talks to Firestore. Every read and write goes through the server, and `firestore.rules` refuses everything else.
- Sign-in is a Firebase session cookie (httpOnly, 5 days), checked for revocation on every request. Email addresses are not verified at sign-up (the owner's choice).
- Every staff page and action checks a permission from `lib/roles.ts`. Every new account is a customer.
- Prices and quantities come from the database. Orders, stock and payments change only inside Firestore transactions.
- Audit records are written for staff changes; nothing in the app edits or deletes them.

## Pictures

`lib/image-loader.ts` asks Cloudinary for each picture at the width the screen needs, as WebP or AVIF where the browser takes it. Each banner in `public/banners` has an `-828.webp` copy for phones: add one when you add a banner file. The shop's catalogue is held for 30 seconds and dropped at once after a staff change.
