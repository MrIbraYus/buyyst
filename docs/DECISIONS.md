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
