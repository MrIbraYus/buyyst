import { NextResponse, type NextRequest } from "next/server";
import { settle } from "@/features/checkout/payments";

/** Paystack sends the customer back here. Only the reference is read; the outcome comes from Paystack's API. */
export async function GET(request: NextRequest) {
  const reference = (request.nextUrl.searchParams.get("reference") ?? "").slice(0, 100);
  const state = /^BY-[A-F0-9]{12}$/.test(reference) ? await settle(reference) : "failed";
  return NextResponse.redirect(new URL(`/checkout/${state}?reference=${encodeURIComponent(reference)}`, request.url));
}
