"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { firebase, requireFirebase } from "@/lib/firebase";
import { sendPasswordReset, signIn, signUp } from "@/lib/identity";
import { safeNext } from "@/lib/redirect";
import { endSession, startSession } from "@/lib/session";
import type { Profile } from "@/lib/types";
import type { Result } from "./result";
import { emailSchema, loginSchema, registerSchema } from "./schemas";

const UNAVAILABLE: Result = { ok: false, message: "Accounts are unavailable right now." };
const INVALID: Result = { ok: false, message: "Check the details and try again." };
const RETRY: Result = { ok: false, message: "Something went wrong. Please try again in a moment." };
const TOO_MANY: Result = { ok: false, message: "Too many attempts. Wait a few minutes and try again." };

const newProfile = (email: string, full_name: string, phone: string | null): Omit<Profile, "id"> => ({
  email, full_name, phone, whatsapp: null, alt_phone: null, preferred_pickup_id: null,
  // Every new account is a customer. Nothing in the sign-up request can choose a role.
  role: "customer", status: "active", created_at: new Date().toISOString(),
});

export async function login(values: z.input<typeof loginSchema>, next: string): Promise<Result> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return INVALID;
  const fb = firebase();
  if (!fb) return UNAVAILABLE;
  const signed = await signIn(parsed.data.email, parsed.data.password);
  if (!signed.ok) {
    if (signed.code === "TOO_MANY_ATTEMPTS_TRY_LATER") return TOO_MANY;
    if (signed.code === "USER_DISABLED") redirect("/suspended");
    return ["INVALID_LOGIN_CREDENTIALS", "INVALID_PASSWORD", "EMAIL_NOT_FOUND"].includes(signed.code) ? { ok: false, message: "Email or password is incorrect." } : RETRY;
  }
  const { idToken, localId } = signed.data;
  const ref = fb.db.collection("users").doc(localId);
  const profile = await ref.get();
  // Covers an account made in the Firebase console, which has no profile yet.
  if (!profile.exists) await ref.set(newProfile(parsed.data.email, "", null));
  else if (profile.data()!.status !== "active") redirect("/suspended");
  const name = String(profile.data()?.full_name ?? "").trim().split(/\s+/)[0];
  await startSession(idToken);
  // Read once by the browser, which shows the greeting and removes it.
  (await cookies()).set("welcome", name, { maxAge: 60, sameSite: "lax", path: "/" });
  redirect(safeNext(next));
}

export async function register(values: z.input<typeof registerSchema>, next: string): Promise<Result> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return INVALID;
  if (!firebase()) return UNAVAILABLE;
  const { email, password, full_name, phone } = parsed.data;
  const created = await signUp(email, password);
  if (created.ok) {
    await requireFirebase().db.collection("users").doc(created.data.localId).set(newProfile(email, full_name, phone));
  } else if (created.code === "TOO_MANY_ATTEMPTS_TRY_LATER") return TOO_MANY;
  else if (created.code === "WEAK_PASSWORD") return { ok: false, message: "Choose a stronger password." };
  else if (created.code === "EMAIL_EXISTS") return { ok: false, message: "That email address already has an account. Sign in instead." };
  else return RETRY;
  redirect(`/login?registered=1&next=${encodeURIComponent(safeNext(next))}`);
}

export async function requestReset(values: z.input<typeof emailSchema>): Promise<Result> {
  const parsed = emailSchema.safeParse(values);
  if (!parsed.success) return INVALID;
  if (!firebase()) return UNAVAILABLE;
  const sent = await sendPasswordReset(parsed.data.email);
  if (!sent.ok && sent.code === "RESET_PASSWORD_EXCEED_LIMIT") return TOO_MANY;
  // The same answer whether or not the address has an account.
  return { ok: true, message: "If that address has an account, a reset link is on its way." };
}

export async function logout() {
  await endSession();
  redirect("/");
}
