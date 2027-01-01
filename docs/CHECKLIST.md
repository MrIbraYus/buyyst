# Development checklist

Done = built and checked. Pending = not started. Blocked = needs something from the owner.
Section numbers refer to `SPEC.md`.

## Phase 1: Foundation
- [x] Asset inspection (§2)
- [x] Next.js, TypeScript, Tailwind, shadcn/ui setup (§3)
- [x] Design tokens, fonts, logos, icons, base components (§4)
- [x] Database: moved from Supabase to Firebase (Firestore + Firebase Auth) on 2027-01-01 at the owner's request. Where `SPEC.md` says Supabase, read Firebase. The Supabase version is kept at git ref `refs/backup/supabase-version`
- [x] `npm run setup` run on the Firebase project: deny-all rules published, eight banners added
- [ ] Not checked against the real Firebase project: sign-in and orders. Database is in a new project used only by the shop

## Pending
- [x] Phase 2: header, bottom navigation, footer, banner carousel, categories, homepage, shop, search, product page (§7, §8), checked with sample data
- [x] Phase 3: sign up, sign in, password reset, sign out, route guards, profile, saved addresses (§6, §10), checked with a stand-in
  - [ ] Blocked: real sign-up and reset emails need the Firebase setup in README
- [x] Phase 4: cart, wishlist, checkout, 30-minute stock holds, Paystack (test keys only), signed webhook, retry, order limits (§9, §11); rules tested, screens clicked through with a stand-in
  - [ ] Blocked: a real test payment needs Firebase sign-in working
  - [ ] Not tested: two buyers paying for the last unit at exactly the same moment (Firestore transactions cover it; the test stand-in runs one at a time)
  - [ ] Set in the Paystack dashboard after deploying: webhook URL `<site>/api/webhooks/paystack`
- [x] Light and dark themes (follows the device until the visitor chooses)
- [x] Phase 5: customer orders, order details and pre-orders, staff order screens, pre-order allocation, date changes, delivery areas and pickup points, in-app notifications, (§12, §13, §14, §15); rules tested, screens clicked through with a stand-in
  - [x] Changed 2027-01-01 at the owner's request (overrides `SPEC.md`): no email verification at sign-up and no order emails; notifications stay in the account, with a pop-up and sound
- [x] The owner's eight banners, two side by side from tablet width; they link to category addresses (`home`, `gaming`, `beauty`, `sneakers`, `bags`, `watches`, `audio`, `travel`) that fill once those categories exist
- [x] Phase 6: dashboard, products (variants, images, bulk actions), categories, banners, inventory, order filters, CSV export, refund records, contact settings (§17)
  - [ ] Not tested: a real Cloudinary upload
  - [ ] Support inbox and FAQ management (§17) come with Phase 8
- [ ] Phase 7: users, role changes, suspension, audit log screens (§18, §19)
- [ ] Phase 8: FAQ support, live chat, WhatsApp (§16)
  - [x] FAQ editor in the staff area; delivery and pickup questions saved as hidden drafts
  - [ ] Live chat
- [ ] Phase 9: motion, accessibility, responsiveness, performance, SEO (§4, §24)
- [ ] Phase 10: testing, security review, documentation, deployment (§27, §28)
- [x] Information pages (§20)
  - [x] Returns, pre-order, privacy and terms pages written from the owner's policy document; FAQs published
  - [x] Super Admin Business settings: contact, hours, legal details, social links, payment switch, editable policies (details: `BUSINESS_CONFIGURATION.md`)
  - [ ] Optional details still to enter: see `BUSINESS_CONFIGURATION.md`

## Business configuration needed before launch
- [ ] Official email (`info.buyyst.com` is not an address)
- [ ] Pickup addresses and opening hours (19 offices loaded, hidden until confirmed with each one)
- [ ] Delivery fees and periods (223 areas loaded, hidden; periods proposed, no fees)
- [x] Return, refund and pre-order cancellation rules
- [ ] Privacy policy and terms (published from the owner's document; record retention period and legal review outstanding)
- [ ] Firebase, Paystack, Cloudinary, Vercel accounts

## Staff area changes asked for on 2027-01-01

- [x] Dashboard layout: sidebar, icons, summary cards, sales chart, tables, page numbers
- [x] One-step Add product page with several pictures uploaded from the device
- [x] Edit and delete from the product list (a product with orders is archived, not erased)
- [x] Purchases page: what was paid for and who bought it
- [ ] Not checked signed in on the real project; one test upload to Cloudinary worked

## 2027-01-01: order pages and motion
- [x] Staff order page offers only the next possible steps and points to Pre-orders for items awaiting stock (unit test; not yet clicked through signed in).
- [x] Product pictures on customer order, pre-order, confirmation and checkout screens (not yet viewed signed in).
- [x] Storefront motion; see ANIMATION_RESEARCH.md.
- [ ] Check motion with reduced motion on and on a real phone.

## 2027-01-01: batch 3 and delivery
- [x] Delivery types, one charge per order, admin delivery/product screens, import review, estimator and delivery page (type check, tests and build only)
- [ ] Blocked: import of 130 products, 506 delivery settings and 8 areas (database daily limit); then check the screens with real data

## Delivery rates and options (2027-01-01)
- [x] Five delivery options, usual-fee ranges, approved rates (applied to the temporary database only)
- [ ] Main database: run the batch 3 import, then `node scripts/set-delivery-areas.mjs <delivery workbook> --apply --show-pickups`
- [x] Fees, delivery times and pickup points from the delivery workbook (temporary database)
- [ ] Check checkout and staff delivery screens signed in
