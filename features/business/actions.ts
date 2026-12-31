"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PAGES, UNWRITTEN_PAGES } from "@/config/pages";
import { requirePermission } from "@/lib/security/guard";

export type State = { message?: string };

const phone = z.string().regex(/^(\+[1-9]\d{7,14})?$/, "Phone numbers need the country code, such as +233…");
const schema = z.object({
  name: z.string().min(1, "Enter the business name").max(100), legal_name: z.string().max(200), location: z.string().max(200),
  phone, whatsapp: phone, email: z.union([z.literal(""), z.email("Enter a valid email address")]), hours: z.string().max(500),
  estimates: z.string().max(3000), pickup_hours: z.string().max(1000),
  return_days: z.string().regex(/^[1-9]\d?$/, "Return days must be a number from 1 to 99"), refund_days: z.string().min(1).max(30),
});

/** Super Admin only: business details, the two approvals and any rewritten page. RLS applies the same rule. */
export async function saveBusiness(_: State, form: FormData): Promise<State> {
  const { supabase } = await requirePermission("settings.manage", "/super-admin/business");
  const get = (name: string) => String(form.get(name) ?? "").replace(/\r\n/g, "\n").trim();
  const parsed = schema.safeParse(Object.fromEntries(Object.keys(schema.shape).map((k) => [k, get(k)])));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  const { estimates, pickup_hours, return_days, refund_days, ...business } = parsed.data;
  const records = [
    { key: "business", value: business, is_public: true },
    { key: "delivery", value: { estimates, pickup_hours }, is_public: form.get("publish_delivery") === "on" },
    { key: "policy", value: { return_days, refund_days }, is_public: form.get("publish_periods") === "on" },
  ] as { key: string; value: unknown; is_public: boolean }[];
  const drop: string[] = [];
  for (const slug of [...Object.keys(PAGES), ...Object.keys(UNWRITTEN_PAGES)]) {
    const text = get(`page.${slug}`);
    const original = slug in PAGES ? PAGES[slug as keyof typeof PAGES].text : "";
    // Only rewritten pages are stored, so the supplied wording stays the default.
    if (text && text !== original) records.push({ key: `page.${slug}`, value: text.slice(0, 20_000), is_public: true });
    else drop.push(`page.${slug}`);
  }
  const saved = await supabase.from("platform_settings").upsert(records, { onConflict: "key" });
  if (saved.error) return { message: "Could not save. Check your connection and permissions." };
  const removed = await supabase.from("platform_settings").delete().in("key", drop);
  revalidatePath("/", "layout");
  return { message: removed.error ? "Saved, but a page could not be reset to its original wording." : "Saved." };
}
