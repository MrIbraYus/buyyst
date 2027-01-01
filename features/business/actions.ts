"use server";
import { revalidatePath } from "next/cache";
import type { Result } from "@/features/auth/result";
import { forgetCatalogue } from "@/features/catalogue/queries";
import { INFO_PAGES } from "@/features/content/pages";
import { audit } from "@/features/orders/service";
import { requirePermission } from "@/lib/auth";
import { businessSchema, policySchema } from "./schema";

const done = async (message: string): Promise<Result> => {
  await forgetCatalogue();
  revalidatePath("/", "layout");
  return { ok: true, message };
};
const staff = () => requirePermission("business.manage", "/admin/business");

export async function saveBusiness(values: unknown): Promise<Result> {
  const { db, user } = await staff();
  const parsed = businessSchema.safeParse(values);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  await db.collection("settings").doc("business").set(parsed.data);
  await audit(db, user.id, "settings.business", "settings", "business");
  return done("Saved.");
}

export async function savePolicy(slug: string, values: unknown): Promise<Result> {
  const { db, user } = await staff();
  const parsed = policySchema.safeParse(values);
  if (!Object.hasOwn(INFO_PAGES, slug)) return { ok: false, message: "That page does not exist." };
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  await db.collection("policies").doc(slug).set({ ...parsed.data, updated_at: new Date().toISOString() });
  await audit(db, user.id, "policies.save", "policies", slug);
  return done("Saved. Customers see this wording now.");
}

export async function restorePolicy(slug: string) {
  const { db, user } = await staff();
  if (!Object.hasOwn(INFO_PAGES, slug)) return;
  await db.collection("policies").doc(slug).delete();
  await audit(db, user.id, "policies.restore", "policies", slug);
  done("Restored.");
}
