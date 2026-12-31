# Deployment (not yet deployed)
## Supabase
1. Create separate development and production projects.
2. Use a NEW, EMPTY project. In its SQL editor, paste all of `supabase/setup.sql` (rebuild with `npm run db:bundle`) and run it.
   It stops without changing anything if clashing tables exist. Then check with `npm run db:check`.
3. Auth settings: require email confirmation; set site URL; allow `<site>/auth/callback`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
5. First Super Admin: register normally, then in the SQL editor:
```sql
insert into public.user_roles (user_id, role_id)
select p.id, r.id from public.profiles p, public.roles r
where p.email = 'owner@example.com' and r.key = 'super_admin';
```
## Vercel
Import the repository; set the variables from `.env.example` separately for Preview and Production.
`NEXT_PUBLIC_*` values are fixed at build time, so redeploy after changing them. Add the domain under Project → Domains.
## Later integrations
Cloudinary (signed uploads, V1.3), Paystack test keys and webhook `<site>/api/webhooks/paystack` (V1.5, route not built),
Resend with a verified domain (V1.8). Live payments and real email need explicit approval.
## Backups and recovery
Enable Supabase daily backups or point-in-time recovery on production and test a restore before launch.
Never run destructive production migrations without approval.
