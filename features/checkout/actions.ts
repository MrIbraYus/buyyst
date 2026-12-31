"use server";
import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/env";
import { initialiseTransaction } from "@/lib/payments/paystack";
import { requireUser } from "@/lib/security/guard";
import { paymentsOpen } from "./payments";
import { checkoutSchema, itemsSchema } from "./schema";

export type CheckoutState = { message?: string };

export async function checkout(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const { supabase, user } = await requireUser("/checkout");
  const parsed = checkoutSchema.safeParse(Object.fromEntries([...form].filter(([k]) => !k.startsWith("$"))));
  if (!parsed.success) return { message: parsed.error.issues.map((i) => `${String(i.path[0]).replaceAll("_", " ")} ${i.message}`).join(". ") };
  let items;
  try {
    items = itemsSchema.parse(JSON.parse(String(form.get("items"))));
  } catch {
    return { message: "Your cart could not be read. Reload the page." };
  }
  const v = parsed.data;

  // Keep the customer's details for next time.
  const profile = await supabase.from("profiles").update({ full_name: v.full_name, phone: v.phone, alt_phone: v.alt_phone || null }).eq("id", user.id);
  if (profile.error) return { message: "Your details could not be saved. Please try again." };
  if (form.get("save_address") === "on" && v.street) {
    const { count } = await supabase.from("user_addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id);
    const saved = await supabase.from("user_addresses").insert({ user_id: user.id, full_name: v.full_name, phone: v.phone, region: v.region, city: v.city, area: v.area,
      street: v.street, ghana_post_gps: v.ghana_post_gps || null, landmark: v.landmark || null, instructions: v.instructions || null, is_default: !count });
    if (saved.error) return { message: "The address could not be saved. Please try again." };
  }
  if (!paymentsOpen()) return { message: "Your details are saved. Online payment is not open yet." };

  const { data, error } = await supabase.rpc("place_order", { p: {
    items, method: v.method, zone_id: v.zone_id || null, pickup_id: v.pickup_id || null, name: v.full_name, phone: v.phone,
    address: { region: v.region, city: v.city, area: v.area, street: v.street, ghana_post_gps: v.ghana_post_gps, landmark: v.landmark,
      instructions: v.instructions, alt_phone: v.alt_phone, whatsapp: v.whatsapp },
  } });
  // P0001 carries a message written for the customer; anything else does not.
  if (error) return { message: error.code === "P0001" ? `${error.message.charAt(0).toUpperCase()}${error.message.slice(1)}.` : "The order could not be created. Please try again." };

  const order = data as { reference: string; total_minor: number; email: string };
  const started = await initialiseTransaction({ email: order.email, amount: order.total_minor, reference: order.reference, callback_url: `${siteUrl()}/checkout/callback` });
  if (!started?.authorization_url.startsWith("https://checkout.paystack.com/")) return { message: `Payment could not be started. Order ${order.reference} is saved as unpaid and nothing was charged.` };
  redirect(started.authorization_url);
}
