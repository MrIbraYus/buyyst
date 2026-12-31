# Buyyst — development instructions

Multi-category e-commerce for Ghana (GHS, Paystack, Supabase, Next.js App Router, Vercel).
Full spec: `docs/MASTER_SPECIFICATION.md`. `docs/SIMPLIFICATION_SPECIFICATION.md` supersedes it (and the admin spec) where they conflict.

## Resuming work
1. Read `docs/PROJECT_OVERVIEW.md`, `docs/TASK_PROGRESS.md`, `docs/SESSION_LOG.md`.
2. Check the code matches the ledger (`npm run check`, `npm run test:e2e`).
3. Take the highest-priority READY task in dependency order. Continue without asking.
4. If blocked, mark BLOCKED with the reason in `docs/KNOWN_ISSUES.md` and take another task.

## Task ledger
Edit only `docs/tasks.psv`, then `npm run tasks`. COMPLETED means acceptance criteria met and tests run.
TESTING means built but not verified end to end (usually: needs live Supabase).

## Rules
- Next.js 16: request interception is `proxy.ts`. Check `node_modules/next/dist/docs/` before using an API.
- Money is integer minor units. Prices are computed and verified on the server.
- Every new table: RLS + explicit grants + a test in `tests/db/`. Migrations are append-only once applied anywhere.
- Server enforces permissions (`lib/security/guard.ts`); hiding UI is not enforcement.
- Supplier costs live only in `supplier_products`.
- No fabricated products, prices, reviews, fees, countdowns or analytics. No buttons that do nothing.
- Colours come from tokens in `app/globals.css`. Never put lime text on light surfaces; use forest text on tangerine.
- No live payments, real emails, production migrations or deploys without the owner's explicit approval.
