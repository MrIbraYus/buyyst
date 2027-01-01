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
