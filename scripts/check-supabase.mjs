// Read-only probe of the configured Supabase project. Never prints key values.
// Run: npm run db:check  (or: node --env-file=.env.local scripts/check-supabase.mjs)
import { readdirSync, readFileSync } from "node:fs";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"])
  console.log(name, process.env[name] ? "set" : "empty");
if (!url || !key) process.exit(1);

// Refuse to use a privileged key in the public variable.
const claims = key.split(".")[1];
if (key.startsWith("sb_secret_") || (claims && Buffer.from(claims, "base64url").toString().includes('"service_role"'))) {
  console.error("DANGER: the anon variable holds a secret/service_role key.");
  process.exit(2);
}

const headers = { apikey: key, ...(claims ? { Authorization: `Bearer ${key}` } : {}) };
const get = async (path) => {
  const res = await fetch(new URL(path, url), { headers });
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
};
const dir = new URL("../supabase/migrations/", import.meta.url);
const tables = readdirSync(dir).flatMap((f) => [...readFileSync(new URL(f, dir), "utf8").matchAll(/create table public\.(\w+)/g)].map((m) => m[1]));
const present = [];
for (const table of tables) {
  const { body } = await get(`/rest/v1/${table}?select=*&limit=1`);
  if (body?.code !== "PGRST205") present.push(table);
}
console.log(`Buyyst tables present: ${present.length} of ${tables.length}`);
if (present.length && present.length < tables.length)
  console.log(`This project already has other tables with these names, do not apply setup.sql here: ${present.join(", ")}`);
const auth = await get("/auth/v1/settings");
console.log("auth settings", auth.status, JSON.stringify({
  emailEnabled: auth.body?.external?.email, google: auth.body?.external?.google,
  signupDisabled: auth.body?.disable_signup, autoConfirm: auth.body?.mailer_autoconfirm,
}));
