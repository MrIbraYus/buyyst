"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import type { Result } from "@/features/auth/result";
import { requireUser } from "@/lib/auth";
import { row } from "@/lib/db";
import { isOtherArea } from "@/lib/delivery";
import { sendEmailChange, signIn } from "@/lib/identity";
import { docId } from "@/lib/ids";
import { safeNext } from "@/lib/redirect";
import type { Zone } from "@/lib/types";
import { listAddresses } from "./queries";
import { addressSchema, changeEmailSchema, profileSchema } from "./schemas";

const INVALID: Result = { ok: false, message: "Check the details and try again." };

export async function saveProfile(values: z.input<typeof profileSchema>): Promise<Result> {
  const { db, user } = await requireUser("/account/profile");
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return INVALID;
  await db.collection("users").doc(user.id).update(parsed.data);
  revalidatePath("/account", "layout");
  return { ok: true, message: "Your details are saved." };
}

export async function changeEmail(values: z.input<typeof changeEmailSchema>): Promise<Result> {
  const { user } = await requireUser("/account/profile");
  const parsed = changeEmailSchema.safeParse(values);
  if (!parsed.success) return INVALID;
  if (parsed.data.email === user.email) return { ok: false, message: "That is already your email address." };
  // The password is asked again, so a borrowed phone cannot move the account.
  const signed = await signIn(user.email, parsed.data.password);
  if (!signed.ok) return { ok: false, message: signed.code === "TOO_MANY_ATTEMPTS_TRY_LATER" ? "Too many attempts. Wait a few minutes and try again." : "Your password is incorrect." };
  const sent = await sendEmailChange(signed.data.idToken, parsed.data.email);
  if (!sent.ok) return { ok: false, message: "That address cannot be used." };
  return { ok: true, message: "Check the new address for a confirmation link. Your address changes once you confirm it." };
}

/** Writes one address and keeps exactly one of the customer's addresses as the default. */
async function writeAddress(userId: string, id: string | null, data: object | null, makeDefault: boolean) {
  const { db } = await requireUser("/account/addresses");
  const mine = await listAddresses(db, userId);
  if (id && !mine.some((a) => a.id === id)) throw new Error("Address not found");
  const ref = id ? db.collection("addresses").doc(id) : db.collection("addresses").doc();
  const others = mine.filter((a) => a.id !== ref.id);
  const isDefault = data !== null && (makeDefault || !others.some((a) => a.is_default));
  const batch = db.batch();
  if (data === null) batch.delete(ref);
  else if (id) batch.update(ref, { ...data, is_default: isDefault });
  else batch.set(ref, { ...data, is_default: isDefault, user_id: userId, created_at: new Date().toISOString() });
  if (isDefault) for (const a of others) if (a.is_default) batch.update(db.collection("addresses").doc(a.id), { is_default: false });
  // Removing the default passes it to the oldest one left.
  if (data === null && others.length && !others.some((a) => a.is_default)) batch.update(db.collection("addresses").doc(others[0].id), { is_default: true });
  await batch.commit();
  revalidatePath("/account", "layout");
}

/** `id` is null for a new address. */
export async function saveAddress(id: string | null, values: z.input<typeof addressSchema>, next?: string): Promise<Result> {
  const { db, user } = await requireUser("/account/addresses");
  const parsed = addressSchema.safeParse(values);
  if (!parsed.success || (id !== null && !docId.safeParse(id).success)) return INVALID;
  const { zone_id, region } = parsed.data;
  const zone = zone_id ? await row<Zone>(db, "delivery_zones", zone_id) : null;
  if (zone_id && (!zone || !zone.is_active || zone.region !== region)) return { ok: false, message: "Choose your area again." };
  const city = zone && !isOtherArea(zone.name) ? zone.name : parsed.data.city;
  if (city.length < 2) return { ok: false, message: "Enter the name of your town or area." };
  // Details the form no longer asks for are cleared, so nothing hidden is sent with an order.
  await writeAddress(user.id, id, { ...parsed.data, city, ghana_post_gps: null, landmark: null, instructions: null }, parsed.data.is_default);
  redirect(safeNext(next, "/account/addresses"));
}

export async function deleteAddress(form: FormData) {
  const { user } = await requireUser("/account/addresses");
  await writeAddress(user.id, docId.parse(form.get("id")), null, false);
}

export async function makeDefaultAddress(form: FormData) {
  const { user } = await requireUser("/account/addresses");
  await writeAddress(user.id, docId.parse(form.get("id")), {}, true);
}
