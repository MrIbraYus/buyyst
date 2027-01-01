import { settle } from "@/features/checkout/payments";
import { validSignature } from "@/lib/paystack";

/** Signed by Paystack. A repeated delivery is harmless, because a payment is recorded only once. */
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 100_000 || !validSignature(body, request.headers.get("x-paystack-signature"))) return new Response("Invalid signature", { status: 401 });
  let event: { event?: string; data?: { reference?: unknown } };
  try {
    event = JSON.parse(body);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const reference = event.data?.reference;
  // An error here answers 500, so Paystack sends the event again.
  if (event.event === "charge.success" && typeof reference === "string") await settle(reference);
  return new Response("ok");
}
