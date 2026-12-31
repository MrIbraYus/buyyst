# Architecture
- Next.js App Router, Server Components by default; client components only for theme, bottom nav, carousel, forms.
- `proxy.ts` refreshes the Supabase session and redirects anonymous users; layouts/pages re-check permissions.
- Reads use the visitor's Supabase session, so RLS applies. Writes to orders/payments will go through server code with the service role.
- `features/` domain logic, `components/` UI, `lib/` infrastructure, `supabase/migrations/` schema.

## Preorder and fulfilment design (schema ready, logic not built)
Paid order item (`is_preorder`) → supplier shipment → `inventory_receipts` → `inventory_allocations` (oldest paid first,
partial allowed) → item stage `available` → fulfilment group → contact log → delivery/collection.
Product availability changing never marks past orders ready; only allocation does. Countdowns are display only.

## Payments design (V1.5)
Server initialises Paystack with a server-computed amount → webhook signature check → `webhook_events` unique
(provider, event_id) → verify with Paystack → one successful payment per order (unique index) → reserve stock in one transaction.

## Supplier integration considerations
Manual and CSV/JSON first. APIs only where the platform grants access; no scraping behind logins, CAPTCHA or bot checks.
Imported media needs rights to use it. Costs stay in staff-only tables.
