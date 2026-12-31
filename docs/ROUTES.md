# Routes
"Stub-tested" means the page renders against a fake Supabase (`tests/signed-in/`), not a real project.

| Route | State |
|---|---|
| `/` | Banners, categories, bento, new arrivals, collections, discover, newsletter |
| `/shop`, `/categories`, `/category/[slug]`, `/search` | Basic; no filters or sorting |
| `/product/[slug]` | Variants, add to cart, wishlist |
| `/cart`, `/wishlist` | Stored in the browser; prices read from the server |
| `/checkout` | Sign-in required; address, delivery or pickup, summary. No order or payment |
| `/checkout/{success,pending,failed}` | Shows the payment status held in the database |
| `/info/[slug]` | Text from `platform_settings` key `page.<slug>`, else "not published yet" |
| Auth pages, `/auth/callback` | Built, needs live Supabase |
| `/account` and profile, addresses, orders, orders/[id], preorders, notifications, support, support/[id], settings | Stub-tested |
| `/admin` overview, inventory, media, products/import, orders/[id], preorders/[id] | Stub-tested |
| `/admin/{products,variants,images,categories,collections,banners,homepage,promotions,shipping,pickup-locations,support,reviews}` (+ `/[id]`) | Generic list and editor, `features/admin/resources.ts` |
| `/admin/{orders,preorders,fulfilment,customers}` | Lists, read only |
| `/super-admin` overview, users, staff, finance, system | Stub-tested |
| `/super-admin/{roles,suppliers,settings,features}` (+ `/[id]`) | Generic list and editor |
| `/super-admin/{pricing,transactions,refunds,audit-logs}` | Lists, read only |
| `/super-admin/{analytics,live-users}` | States that nothing is collected |

## Added by Buyyst Command
Removed 2026-12-31: the homepage, promotions, media, reviews, suppliers, pricing, finance, transactions, refunds, analytics, features and system pages.
| Route | State |
|---|---|
| `/admin/brands` | Generic list and editor |
| `/admin/products/[id]/preview` | Staff-only storefront preview |
| `/admin/export/...` | CSV of a list under the same filters and permission (5,000 rows) |

Spec routes not built: discover, supplier updates, arrivals, deliveries, returns, refunds under admin, transactions under admin,
attributes, coupons, flash sales, campaigns, pages, customer detail, exchange rates, jobs.
