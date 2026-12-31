import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/env";
import { testKey, verifyTransaction } from "@/lib/payments/paystack";

/** The service role can mark orders paid, so it is created only here. */
function service() {
  const env = supabaseEnv();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return env && key ? createClient(env.url, key, { auth: { persistSession: false } }) : null;
}

export const paymentsOpen = () => Boolean(testKey() && service());

/** Asks Paystack what happened and records it. The caller's own claim about the payment is never used. */
export async function settle(reference: string): Promise<"success" | "pending" | "failed"> {
  const db = service();
  const result = db ? await verifyTransaction(reference) : null;
  if (!db || !result || result.reference !== reference) return "pending";
  if (result.status === "success") {
    const { data, error } = await db.rpc("confirm_payment", { p_reference: reference, p_amount: result.amount, p_currency: result.currency, p_channel: result.channel });
    if (error) throw new Error("Could not record the payment");
    return data === "paid" || data === "already" ? "success" : "pending";
  }
  if (result.status === "failed" || result.status === "reversed") {
    const { error } = await db.rpc("fail_payment", { p_reference: reference });
    if (error) throw new Error("Could not record the payment");
    return "failed";
  }
  return "pending";
}
