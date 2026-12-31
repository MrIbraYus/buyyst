"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { siteUrl } from "@/lib/env";
import { safeNext } from "@/lib/security/redirect";
import { serverClient } from "@/lib/supabase/server";
import { forgotSchema, loginSchema, registerSchema, resetSchema, type FormState } from "./schemas";

const NOT_CONFIGURED = "Accounts are not available yet: the store's sign-in service has not been connected.";

function read(form: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "")]));
}
function invalid(error: z.ZodError, values: Record<string, string>): FormState {
  // Never echo passwords back into the page.
  const safe = Object.fromEntries(Object.entries(values).filter(([k]) => k !== "password" && k !== "confirm"));
  return { errors: z.flattenError(error).fieldErrors as FormState["errors"], values: safe };
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const values = read(form, ["email", "password"]);
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const supabase = await serverClient();
  if (!supabase) return { message: NOT_CONFIGURED };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { message: "Email or password is incorrect, or the email is not verified yet.", values: { email: values.email } };
  redirect(safeNext(form.get("next")));
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const values = read(form, ["fullName", "phone", "email", "password"]);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const supabase = await serverClient();
  if (!supabase) return { message: NOT_CONFIGURED };
  const flag = await supabase.from("feature_flags").select("enabled").eq("key", "registration").maybeSingle();
  if (flag.data?.enabled === false) return { message: "New registrations are paused at the moment." };
  const { fullName, phone, email, password } = parsed.data;
  const next = safeNext(form.get("next"));
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone }, emailRedirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) return { message: "We could not create that account. Try again shortly.", values: { fullName, email } };
  redirect("/verify-email");
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const values = read(form, ["email"]);
  const parsed = forgotSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const supabase = await serverClient();
  if (!supabase) return { message: NOT_CONFIGURED };
  await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
  // Same answer whether or not the address has an account.
  return { ok: true, message: "If that address has an account, a reset link is on its way." };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const values = read(form, ["password", "confirm"]);
  const parsed = resetSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const supabase = await serverClient();
  if (!supabase) return { message: NOT_CONFIGURED };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { message: "This reset link is no longer valid. Request a new one." };
  redirect("/account");
}

export async function signInWithGoogle(form: FormData) {
  const supabase = await serverClient();
  if (!supabase) redirect("/login");
  const next = safeNext(form.get("next"));
  const { data } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  redirect(data.url ?? "/login");
}

export async function signOut() {
  const supabase = await serverClient();
  await supabase?.auth.signOut();
  redirect("/");
}
