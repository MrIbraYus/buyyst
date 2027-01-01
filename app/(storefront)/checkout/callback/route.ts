import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { settle } from "@/features/checkout/payments";

/** Paystack sends the customer back here. The reference is only a hint: Paystack is asked what really happened. */
export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference") ?? "";
  const orderId = /^[A-Z0-9-]{6,40}$/.test(reference) ? await settle(reference) : null;
  redirect(orderId ? `/checkout/${orderId}` : "/account");
}
