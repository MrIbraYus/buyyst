# Buyyst

Mobile-first multi-category shop for Ghana. Early build: see `docs/IMPLEMENTATION_STATUS.md`.

## Run locally
```
npm install
cp .env.example .env.local   # optional; without Supabase the shop runs with empty states
npm run dev
```
## Check
```
npm run check       # typecheck, lint, unit and database tests, build
npm run test:e2e    # browser tests (uses installed Microsoft Edge; set PW_CHANNEL to change)
```
Setup of hosted services: `docs/DEPLOYMENT.md`.

## Previewing signed-in pages
`npm run demo`, then open http://127.0.0.1:54399 and pick Customer, Admin or Super Admin. Fake data; nothing is saved.
