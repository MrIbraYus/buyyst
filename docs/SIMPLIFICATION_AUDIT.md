# Simplification audit — 2026-12-31

Against `SIMPLIFICATION_SPECIFICATION.md`. A code-level review of routes, navigation and packages, not a security or performance audit.

## Done
| Item | Change |
|---|---|
| AliExpress product sourcing | Pages, code, tests, migration 0009, environment variables and research note removed |
| Product description | No longer required to publish |
| Product images | Multi-file upload to Cloudinary, main image choice, thumbnails on the product page |

## Keep
Storefront, sign-in, cart, wishlist, checkout summary, customer account, banners and carousel, products, categories, orders,
preorders, customers, pickup locations, delivery zones, audit log, roles and permissions, RLS and money rules.
Every listed package in `package.json` is imported somewhere; none looks unused.

## Remove or merge next (nothing below has been removed yet)
| Item | Proposal | Check first |
|---|---|---|
| Homepage builder (`/admin/homepage`) | Remove page; keep fixed section order | The storefront reads `homepage_sections` |
| Promotions, pricing rules | Remove pages; a product's compare-at price covers discounts | No order code depends on them |
| Suppliers, brands, collections, reviews, media | Remove pages; keep tables | Brand and collection filters, homepage collections |
| Fulfilment queue, inventory pages | Fold into orders, preorders and the product editor | Stock adjustment function and arrival allocation |
| Super-admin finance, transactions, refunds, analytics, system, feature flags | Remove pages | Registration reads the `registration` flag |
| CSV import | Keep or remove: not asked for | — |

Tables stay: dropping them needs an approved migration and gains little.

## Still to build for the new specification
1. Product editor on one page: images at creation, variants, availability and stock together.
2. Paystack initialisation, verification and webhook (test mode).
3. Checkout that creates orders, with required contact and location details.
4. Arrival allocation for preorders, expected-date changes, customer notifications.
5. Admin and super-admin overview statistics, online users, customer details.
6. Banner upload, scheduling and ordering.
