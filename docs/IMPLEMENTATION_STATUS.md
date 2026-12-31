# Implementation status
Tested: theme, navigation, banner carousel, schema, RLS and admin database functions (on PGlite), anonymous route
protection, input parsing, and every page rendering signed out and signed in (the latter against a fake Supabase).
Built, not verified against a real project: authentication, catalogue, cart pricing, account pages, admin and
super admin screens and their save actions.
Buyyst Command: see `ADMIN_AUDIT.md` (starting point) and `ADMIN_TRACEABILITY.md`.
Not built: payments, order creation, preorder and fulfilment workflows, notification delivery, analytics,
media upload, supplier imports from supplier sites, service worker. No external service is connected.
Per task: `TASK_PROGRESS.md`.
