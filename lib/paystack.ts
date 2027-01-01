import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** Test keys only, unless live payments have been switched on deliberately with PAYSTACK_LIVE=true. */
export function paystackKey() {
  const key = process.env.PAYSTACK_SECRET_KEY ?? "";
  return key.startsWith("sk_test_") || (key.startsWith("sk_live_") && process.env.PAYSTACK_LIVE === "true") ? key : null;
}

async function call<T>(path: string, body?: object): Promise<T | null> {
  const key = paystackKey();
  if (!key) return null;
  try {
    const response = await fetch(`https://api.paystack.co${path}`, {
      method: body ? "POST" : "GET", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const json = (await response.json()) as { status?: boolean; data?: T };
    return response.ok && json.status && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export const initialiseTransaction = (input: { email: string; amount: number; reference: string; callback_url: string }) =>
  call<{ authorization_url: string }>("/transaction/initialize", { ...input, currency: "GHS", channels: ["mobile_money", "card"] });

export const verifyTransaction = (reference: string) =>
  call<{ status: string; amount: number; currency: string; channel: string; reference: string }>(`/transaction/verify/${encodeURIComponent(reference)}`);

export function validSignature(body: string, signature: string | null) {
  const key = paystackKey();
  if (!key || !signature) return false;
  const expected = Buffer.from(createHmac("sha512", key).update(body).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
