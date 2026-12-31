# Administration audit — 31 December 2026 (start of Buyyst Command)

Method: read the routes, components, actions and migrations; rendered every page against a fake Supabase.
No save action has ever run against a real Supabase project, so nothing below counts as fully verified live.

Classes: **Partial**, **Frontend only**, **Backend only** (schema exists, no screen), **None**, **Blocked**.

| Area | Class | What exists | What is missing or wrong |
|---|---|---|---|
| Shell and navigation | Partial | Flat link list, theme switch | Grouping, drawer, collapse, breadcrumbs, search, profile, logout; links shown regardless of permission |
| Lists | Partial | Server pages of 50, one-column search | Sorting, filters, page sizes, selection, bulk actions, export, column control, loading state |
| Overview | Partial | 8 figures, date range | Most spec metrics, charts, alerts, links into filtered lists |
| Products | Partial | List, create, edit, variants, image by address | Thumbnails, price and stock in list, filters, bulk actions, duplicate, archive, brand, specs, SEO, scheduling, upload, history |
| Categories | Partial | CRUD | Product assignment from the category side, artwork upload |
| Collections | Partial | CRUD | Cannot add products to a collection |
| Brands, attributes | Backend only | Tables | No screens |
| Reviews | Partial | Moderate status | Filters, product and customer context |
| Sourcing | Backend only | `suppliers`, `supplier_products`, `import_jobs`, `product_imports`; CSV import to drafts | Discovery, fetching, staging, approval, monitoring |
| AliExpress | Blocked | Nothing | Needs an approved developer account and keys |
| Inventory | Partial | Levels, atomic adjustment, recent movements | Receipts, reservations, allocation, filters, export |
| Orders, preorders, fulfilment | Partial | Read-only lists and details | Every status change, contact logging, allocation |
| Payments, refunds | Blocked | Read-only lists | Paystack keys; no payment flow exists |
| Customers | Partial | List | Detail page, history |
| Marketing | Partial | Banners, homepage rows, promotions, delivery zones | Coupons, flash sales, campaigns, preview, drag ordering; promotions never applied at checkout |
| Media | Blocked | Lists image addresses | Cloudinary account |
| Staff, roles | Partial | Grant and remove roles, permission matrix | Invitations, default role set, sessions |
| Live users, analytics | None | Honest empty pages | Presence, events |
| Finance | Partial | Three totals from payments | Costs, fees, estimates |
| Notifications, sound | Backend only | Tables | Everything else |
| System health | Partial | Database check and key presence | Real service checks |
| Audit log | Partial | Triggers on 17 tables, list | Filters, names instead of IDs |

## Security findings
- Permissions are enforced on the server and by RLS. Hiding links is not relied on.
- Suspension is enforced by the app's sign-in guard only, not by RLS.
- No rate limiting and no staff MFA.
- Supplier tables require `suppliers.manage`, which the Admin role lacks, so sourcing needs its own permissions.
