# Buyyst: project overview

Buyyst is the public brand of a single-business online shop for Ghana: ready stock and pre-orders, delivery or pickup, prices in GH₵.

| | |
|---|---|
| Stack | Next.js 16 (App Router), React, TypeScript, Tailwind |
| Data | Firestore, server only; Firebase Auth |
| Images | Cloudinary |
| Payments | Paystack (test mode until the owner approves live) |
| Hosting | Vercel, deployed by pushing `main` |
| Roles | customer, admin, super_admin (`lib/roles.ts`) |

`docs/SPEC.md` is the full specification (it predates the Firebase switch). `docs/CHECKLIST.md` tracks progress.

## Business rules (owner's instructions, 2027-01-01) — read every session

Before working, also read `docs/PROJECT_OVERVIEW.md`, `docs/BUSINESS_CONFIGURATION.md` and `docs/DECISIONS.md`.

- **Brand:** always "Buyyst" on the storefront, staff screens, notifications, emails, receipts, policies, banners and marketing. Add legal seller details only where legally required, from Business Settings.
- **Private, never customer-facing** unless the law requires it: shareholders, ownership, profit sharing, capital, internal financial agreements, registration progress, supplier costs, margins, internal discussions. Do not commit their values either.
- **Never show customers** "pending", "awaiting confirmation", "incomplete", "not configured", "not published yet", placeholders, developer notes or TODOs. Hide unconfigured information; put warnings in the staff area. If missing information legally blocks a transaction, restrict it until configured.
- **Do not ask** about registration, ownership, certificates, address, domain, email, support hours, delivery or pickup arrangements, return policy or anything configurable later. Use an editable default, keep unverified facts unpublished, make it editable in Super Admin Business Settings, note it in `docs/BUSINESS_CONFIGURATION.md` and carry on.
- **Never fabricate** official business credentials, legal information, financial records or third-party agreements.
- **Decide yourself:** design, architecture, data, admin features, workflows, proposed policies, security, performance, accessibility, SEO, testing, documentation.
- **Ask first only for:** real money, legal declarations and official registration facts, missing service credentials, irreversible or destructive operations, live payments, production deployment, real third-party agreements.
