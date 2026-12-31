# Decisions
1. TypeScript 5.9 and ESLint 9, not the newest majors, for lint tooling compatibility.
2. PGlite for database tests: no Docker or Supabase CLI on this machine.
3. Server actions with Zod for auth forms; React Hook Form arrives with multi-step checkout.
4. Libraries are added when first used: GSAP, Lenis, TanStack, Zustand, Recharts, Cloudinary, Resend not yet installed.
5. Fallback banners are typographic, brand-only, with no offers or prices.
6. Banners are 16:9 (1600×900), one per view on phones and two on desktop, so they never become a hero.
7. Cart and wishlist live in the browser for now; prices and stock are always read from the server.
7. Homepage sections come from a fixed code registry; the database controls order and visibility only.
8. Browser tests use installed Edge to avoid downloading browsers.
