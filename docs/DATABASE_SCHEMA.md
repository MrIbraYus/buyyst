# Database schema
Authoritative source: `supabase/migrations/` (0001 identity, 0002 catalogue and suppliers, 0003 inventory/commerce/preorders/pricing,
0004 marketing/engagement/platform, 0005 RLS and grants, 0006 reference data).

Choices that differ from the spec's table list:
- `inventory_allocations` covers preorder allocations too (no separate `preorder_allocations`).
- Added `brands`, `delivery_zones`, `order_notes`.
- Availability, price and preorder settings are per variant.
Not yet modelled: supplier credentials (will not be stored in plain tables), banner impression/click rollups.

Invariants enforced in the database: reserved <= on_hand; order totals add up; one successful payment per order;
order item snapshot immutable; audit log append-only; last super admin protected; banner links internal only.
Tested on PGlite with a stub `auth` schema. Not yet applied to hosted Supabase (V1.0-DB-003).
