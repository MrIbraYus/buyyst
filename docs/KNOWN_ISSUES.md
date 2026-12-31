# Known issues and blockers
## Needed from the owner
- An empty Supabase project: blocks DB-003, AUTH-002 and everything after checkout. The project configured on
  2026-12-31 already holds `user_preferences`, `notifications`, `push_subscriptions`, `audit_logs`, `feature_flags`,
  so nothing was applied to it.
- `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` is not a recognised Supabase secret key (needed from V1.5).
- Paystack test keys; Cloudinary account; Resend with a verified domain.
- Delivery regions, fees and pickup locations.
- Contact details, social links, and approved shipping, returns, privacy, terms and FAQ text.
- Real product data and images you have the right to use.

## Defects and limits
- Carousel has slide transitions only (no crossfade).
- Product listings show the cheapest variant's price with no "from" label.
- `/category/[slug]` and `/shop` cap or page at 24; category pages have no pagination.
- Policy and contact pages say "not published yet" until text is added under Super Admin settings.
- Dashboards: products cannot be added to collections; contact attempts cannot be logged; order, preorder and refund
  changes are not possible; audit entries show user and record IDs, not names.
- Promotions can be saved but are not applied at checkout. Only the `registration` feature flag is enforced.
- Suspension is enforced by the app's sign-in guard, not by Row Level Security.
- Homepage banner/section queries do not surface errors to staff.
- Project is not a git repository yet.

## Buyyst Command
- Products list shows supplier cost in the supplier's currency, and only to roles with `suppliers.manage`; no subcategory filter.
- Product editor lacks image upload, variant generator, scheduling and a supplier cost panel.
- "Select all matching" is limited to 500 records.
- List state is kept by the browser's Back button, not by breadcrumb links.

## Images
- Multi-image upload has not been run against the real Cloudinary account: it needs a signed-in staff user on a real database.
- Images can be uploaded after a product is first saved, not on the new-product form.
- Removing an image record does not delete the file from Cloudinary.
