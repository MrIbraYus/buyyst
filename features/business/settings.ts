import { serverClient } from "@/lib/supabase/server";

/** Contact details the owner supplied. Anything left empty is hidden, never filled with a placeholder. */
export const BUSINESS = { name: "Buyyst", legal_name: "", location: "Kumasi, Ashanti Region, Ghana", phone: "+233240832129", whatsapp: "+233240832129", email: "", hours: "" };
export type Business = typeof BUSINESS;

/** Proposed by the owner. Nothing here is public until a Super Admin approves it, and none of it is charged at checkout. */
export const DRAFT_DELIVERY = {
  estimates: `Kumasi Central | GH₵15–25 | 1–2 working days
Greater Kumasi | GH₵25–40 | 1–3 working days
Other areas in Ashanti Region | GH₵30–50 | 2–4 working days
Accra and Tema | GH₵40–60 | 2–4 working days
Other regions in Ghana | GH₵40–80 | 3–5 working days
Designated pickup locations | Free | Once product is ready`,
  pickup_hours: `Monday to Friday: 8:00 AM – 6:00 PM
Saturday: 9:00 AM – 4:00 PM
Sunday: By appointment
Public holidays: Subject to availability`,
};
export const DRAFT_PERIODS = { return_days: "7", refund_days: "3 to 7" };
export type Delivery = typeof DRAFT_DELIVERY;
export type Periods = typeof DRAFT_PERIODS;

/** Reads settings under the caller's own rights: a visitor gets only rows marked public. */
export async function readSettings(keys: string[]) {
  const supabase = await serverClient();
  const { data } = supabase ? await supabase.from("platform_settings").select("key,value,is_public").in("key", keys) : { data: null };
  return new Map((data ?? []).map((r) => [r.key as string, r as { value: unknown; is_public: boolean }]));
}

export const published = <T>(rows: Awaited<ReturnType<typeof readSettings>>, key: string): T | null => {
  const row = rows.get(key);
  return row?.is_public ? (row.value as T) : null;
};

export async function getBusiness(): Promise<Business> {
  const rows = await readSettings(["business"]);
  return { ...BUSINESS, ...published<Partial<Business>>(rows, "business") };
}
