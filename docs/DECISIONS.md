# Decisions

Newest last. Do not reopen these unless circumstances change.

| Date | Decision |
|---|---|
| 2027-01-01 | Customers see the brand "Buyyst". No company form, registration status or ownership is published. |
| 2027-01-01 | Legal seller details appear on About, Terms, Privacy and Contact only when a Super Admin ticks "Show registration details". |
| 2027-01-01 | Business settings and policy wording are Super Admin only (`business.manage`). Delivery and pickup stay with admins (`settings.manage`). |
| 2027-01-01 | Built-in policy wording is the default; a saved edit replaces it and "Restore original" removes the edit. |
| 2027-01-01 | Online payment is open only with a Paystack key, a database and the "Accept online payments" setting on. Nothing else currently blocks a sale. |
| 2027-01-01 | Imported delivery areas and pickup points stay hidden until switched on. |

## 2027-01-01: fewer database reads
The shop keeps the catalogue in memory and re-reads it only when `meta/catalogue` changes (checked every 30 s) or after an hour. Staff changes and stock movements write that mark.

## 2027-01-01: phones behave like an app (owner's request)
Zoom, bounce and pull-to-refresh are off on touch screens; product pictures zoom only in the full-screen view. The home page shows four products per grid on phones and a compact footer. The shop has a web app manifest, so it can be added to a home screen. Trade-off: people who rely on pinch zoom cannot magnify text.

## 2027-01-01: speed and reloads
Search, shop filters and order search use `next/form`, so they no longer reload the page. Visited pages are reused for 30 seconds (`staleTimes`, cleared by any save), storefront pages show a loading skeleton at once, and the browser connects to Cloudinary early.

## 2027-01-01: footer, categories, shop heading (owner's requests)
Footer has a curved lime-lined top, a WhatsApp help strip, three badges and a faint bag mark; the home "Need help?" section was removed as a duplicate. Home categories show six icons to a line on phones without names (names stay for screen readers). The shop no longer shows a product count.

## 2027-01-01: delivery types and batch 3
One delivery charge per order from `lib/delivery.ts`, shown at checkout and recalculated on the server. Products are Standard, Free in Kumasi or Custom minimum; areas can be in the "Kumasi core" free group; checkout never picks an area for the customer. Unknown fees are agreed and recorded by staff without altering payments. Batch imports: `node scripts/import-catalogue.mjs <folder>` (dry run), `--apply` after `npm run backup`; report under Products, Import review. Older products are matched to their spreadsheet row by exact name, description and price.

## Delivery options and approved rates (owner, 2027-01-01)
- Five product options: standard, free within Kumasi, free nationwide, custom fee, pickup only. A basket with any pickup-only item cannot be delivered.
- Area and regional rates and delivery times come from the owner's `Buyyst-Delivery-and-Pickup.xlsx`, loaded by `scripts/set-delivery-areas.mjs`; staff edit them under Delivery and pickup.
- Unlisted destinations pay the regional fee. A usual range (a guide, never a charge) shows only for an area staff leave without a fee.
- Delivery times are shown only where an area has one recorded; none are made up. Pickup points are shown to customers (owner, 2027-01-01).
- Choosing a region's "Other area" requires the area's name; it is checked at checkout and shown on the order.
- An address is recipient, region, area (from the delivery list) and house or street (owner, 2027-01-01). Checkout uses that area.
- Super Admin sees every account under Users and sets its role; nobody changes their own.
- The home page reshuffles its products every three hours (owner, 2027-01-01). New arrivals come from the newest sixty.

## 2027-01-01 Saved copy of the shop (database reads)

The free database plan ran out of daily reads. What shoppers see is now also saved in `shop_cache` (`lib/catalogue-cache.ts`), so a newly started server reads a few documents, not the whole catalogue.

- A staff change to the shop writes `newMark()` and the copy is made again.
- A sale or stock movement writes `stockMark()`; only products with a newer `updated_at` are read. Any new code that changes a product must set `updated_at` and leave one of the two marks.
- The copy is also remade after six hours. Scripts that write shop data set `meta/catalogue` to a new `version` and `full`.
- Not covered: staff screens and account pages still read their collections directly.

Also: staff product, order and delivery lists use saved copies (`staff-products`, `staff-orders`, `fulfilment`); every order write must set `updated_at`. The header counts unread notifications with `count()`. The 2-minute check reads `latest_note` on the account, written by `notify`.

## 2027-01-01 Temporary database `buyyst-temp2`

The earlier projects hit their daily limit. The shop data (not accounts, orders or carts) was loaded into `buyyst-temp2` from the 13:24 UTC backup. Google sign-in is off there (`NEXT_PUBLIC_GOOGLE_AUTH=false`). Anything added there will not appear in the main database after switching back.
