# Security
In place: RLS on every table with revoke-then-grant; permission function; super admin guards; column-level profile updates;
server-side route guards (fail closed without config); Zod validation; same-site redirect check; generic reset response;
passwords never echoed; framing, MIME, referrer, HSTS and partial CSP headers.

Missing: script nonce CSP, app-level rate limiting (only Supabase Auth's own limits), admin MFA, session revocation UI,
audit writes from admin actions (no admin writes exist yet), hosted RLS verification, security review.

Secrets: only in environment variables; nothing server-secret is used by the current code.
