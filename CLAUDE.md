# Buyyst

`docs/SPEC.md` is the single source of truth. `docs/CHECKLIST.md` tracks progress; keep it current.
This is a fresh build started 2026-12-31. The earlier app in commit bd07a1c is not to be reused.

- Next.js 16: check `node_modules/next/dist/docs/` before using an API.
- Money is integer pesewas, calculated and verified on the server.
- One role system: a `role` on each `users` document and the map in `lib/roles.ts`.
- Database is Firestore, reached only from the server (`lib/firebase.ts`); `firestore.rules` stays deny-all.
- Document shapes are in `lib/types.ts`. Transactions read everything before writing; test rules in `tests/`.
- No invented business data. Brand colours come from tokens in `app/globals.css`.
- `npm run check` before calling work done. No live payments, real emails or deploys without the owner's approval.

## Business rules (owner's instructions, 2027-01-01) — read every session

Before working, also read `docs/PROJECT_OVERVIEW.md`, `docs/BUSINESS_CONFIGURATION.md` and `docs/DECISIONS.md`.

- **Brand:** always "Buyyst" on the storefront, staff screens, notifications, emails, receipts, policies, banners and marketing. Add legal seller details only where legally required, from Business Settings.
- **Private, never customer-facing** unless the law requires it: shareholders, ownership, profit sharing, capital, internal financial agreements, registration progress, supplier costs, margins, internal discussions. Do not commit their values either.
- **Never show customers** "pending", "awaiting confirmation", "incomplete", "not configured", "not published yet", placeholders, developer notes or TODOs. Hide unconfigured information; put warnings in the staff area. If missing information legally blocks a transaction, restrict it until configured.
- **Do not ask** about registration, ownership, certificates, address, domain, email, support hours, delivery or pickup arrangements, return policy or anything configurable later. Use an editable default, keep unverified facts unpublished, make it editable in Super Admin Business Settings, note it in `docs/BUSINESS_CONFIGURATION.md` and carry on.
- **Never fabricate** official business credentials, legal information, financial records or third-party agreements.
- **Decide yourself:** design, architecture, data, admin features, workflows, proposed policies, security, performance, accessibility, SEO, testing, documentation.
- **Ask first only for:** real money, legal declarations and official registration facts, missing service credentials, irreversible or destructive operations, live payments, production deployment, real third-party agreements.

## Backups and cleanup (owner's instructions, 2027-01-01)

- Run `npm run backup` before significant changes (features, data migrations, sign-in, payments, redesigns, upgrades, configuration, deployments, large refactors). See `docs/BACKUP_POLICY.md` and `docs/RECOVERY.md`.
- After verified work, remove temporary files, unused code and dependencies and other clutter without asking; record it in `docs/MAINTENANCE_LOG.md`.
- Never automatically delete brand assets, user-provided files, product images in use, customer, order, payment, transaction or audit records, migrations, environment files, active documentation or the latest verified backup. If unsure, keep it.
