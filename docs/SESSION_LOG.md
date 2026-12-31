# Session log
## 2026-12-31 — session 1 (V1.0 Genesis)
- Completed: GEN-001, 002, 004, 005, 006, 007, DB-001, DB-002, UI-001. In TESTING or IN PROGRESS: see TASK_PROGRESS.
- Created: app/, components/, features/, lib/, proxy.ts, supabase/migrations/ (6), tests/, docs/, config files.
- Modified: nothing pre-existing; `Brand Identity/` untouched.
- Tests: 64 unit/database pass, 48 browser pass, typecheck, lint, build pass. Browser tests found missing h1s and a 360px
  overflow; visual check found swapped logos and autoplay stopping on resize. All four fixed.
- Research (spec part 4): not done beyond package versions and bundled Next docs (GEN-003 is READY).
- Blocked: see KNOWN_ISSUES.
- Next: GEN-003 (ready). With Supabase keys: DB-003 then AUTH-002. Without keys: finish BAN-001 crossfade and SEC-001.
- Decisions: see DECISIONS.

## 2026-12-31 — Supabase keys added
- Probed the configured project read-only: not empty (another app's table names), service key unrecognised. Nothing written.
- Added `supabase/setup.sql` with an empty-database guard, `db:check`, `db:bundle`; browser tests now blank Supabase.
- DB-003 and AUTH-002 remain BLOCKED on an empty project.

## 2026-12-31 — remaining pages
- Tiki-style banners; browser cart and wishlist; checkout summary; info, account, admin and super admin pages.
- Migration 0007: stock adjustment, account status, audit triggers, price history. `setup.sql` rebuilt.
- Tests: 106 unit/database, 48 signed-out browser and 142 signed-in (fake Supabase) pass; typecheck, lint, build pass.
- Not verified: any save action or signed-in flow against a real Supabase project.

## 2026-12-31 — Buyyst Command, first pass
- Added: `ADMIN_SPECIFICATION.md`, `ADMIN_AUDIT.md`, `admin-tasks.psv`, `ADMIN_TRACEABILITY.md`, `SUPPLIER_RESEARCH.md`.
- Built: grouped admin shell; shared data table (search, filters, sort, page sizes, selection, bulk, columns, CSV export);
  product list, bulk actions, duplicate, preview, brands; supplier staging, review, approval and publication.
- Migrations: 0008 product management, 0009 product sourcing. `setup.sql` rebuilt. Not applied to any hosted project.
- Tests: 137 unit/database, 170 signed-in (fake Supabase) and 48 signed-out browser tests pass; typecheck and lint pass.
- Not verified: any save against a real Supabase project.
- Added later: migration 0010 (list filters and columns), collections on the product page. 140 unit/database and 172 signed-in tests pass.
- Next task: CMD-PRD-002 (product editor sections), then CMD-SRC-008 (bulk pricing and approval).

## 2026-12-31 — Simplification, first step
- New owner specification: `SIMPLIFICATION_SPECIFICATION.md` (two pastes, complete). Audit: `SIMPLIFICATION_AUDIT.md`.
- Removed AliExpress sourcing and migration 0009 (never applied to a hosted project). CMD-SRC tasks marked DEFERRED.
- Description optional; multi-image Cloudinary upload, main image, product page thumbnails.
- Image upload added to banner, category and collection artwork fields.
- Removed pages: homepage builder, promotions, media, reviews, suppliers, pricing rules, finance, transactions, refunds, analytics, feature flags, system health. Tables kept.
- Sidebars regrouped. Task list is now `TASKS.md`.
- Tests: 116 unit/database, 128 signed-in (fake Supabase) and 48 signed-out browser tests pass; typecheck, lint and build pass.
- Not verified: any save or upload against real Supabase or Cloudinary.
- Next task: S-53 product editor on one page, then S-30 checkout details.

## 2026-12-31 — Business information and policy pages
- Specification saved as `POLICY_SPECIFICATION.md`; tasks P-01 to P-10 added to `TASKS.md`.
- Added `/about`, `/contact`, `/shipping`, `/returns`, `/preorder-policy`, `/faq`, `/super-admin/business`; old `/info/*` addresses redirect.
- Delivery estimates, pickup hours, return and refund periods stay hidden until a Super Admin approves. Checkout charges unchanged.
- Tests: 119 unit/database, 142 signed-in (fake Supabase) and 52 signed-out browser tests pass; typecheck, lint and build pass.
- Not verified: saving settings or a contact message against a real database.
- Waiting for approval: support button and chat, owner-account rule, pickup map.
- Next task: S-53 product editor on one page.

## 2026-12-31 — Help button, chat, pickup map, owner account
- Migration 0011: pickup map/position/hours, `claim_owner`, chat status trigger. `setup.sql` rebuilt; not applied to a hosted project.
- Owner setup, run in the Supabase SQL editor after setup.sql and before registering:
  `insert into platform_settings (key, value) values ('owner_email', to_jsonb('YOUR_EMAIL'::text));`
- Tests: 122 unit/database, 144 signed-in (fake Supabase) and 54 signed-out browser tests pass; build passes.
- Next task: S-53 product editor on one page.


## 2026-12-31 — Product editor, checkout, orders and test payments, preorder arrivals
- Migrations 0012 (`save_product`), 0013 (`place_order`, `confirm_payment`, `fail_payment`), 0014 (arrivals, date changes, order status, notices). `setup.sql` rebuilt; nothing applied to a hosted project.
- Paystack works only with a `sk_test_` key. The key in `.env.local` is live, so payments stay closed. Paystack has never been called.
- Webhook: `/api/webhooks/paystack` (set it in the Paystack test dashboard once the site has a public address). Return page: `/checkout/callback`.
- Not built: email and push notices, Supabase Realtime (pages refresh themselves instead), refunds and cancelling paid orders.
- Tests: 136 unit/database, 150 signed-in (fake Supabase) and 56 signed-out browser tests.
- Next task: S-92 end-to-end run on a real test project.
