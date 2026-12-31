# Testing
- `npm test`: Vitest. Unit (money, phone, redirects, availability, registration, env, contrast, logo variants) and
  database (migrations + RLS on PGlite with a stubbed Supabase `auth` schema).
- `npm run test:e2e`: Playwright on mobile and desktop against a build with Supabase blanked, even if `.env.local` has keys.
  Live-project flows need a separate test suite.
- Not covered: anything needing a live Supabase project, product rendering with data, accessibility audit, performance.
