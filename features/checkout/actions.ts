"use server";
import { redirect } from "next/navigation";
import { customerOrder } from "@/features/orders/queries";
import { placeOrder, Refusal, retryPayment, type PaymentRequest } from "@/features/orders/service";
import { requireUser } from "@/lib/auth";
import { siteUrl } from "@/lib/env";
import { docId } from "@/lib/ids";
import { initialiseTransaction } from "@/lib/paystack";
import { paymentsOpen, settle } from "./payments";
import { checkoutSchema, type CheckoutInput } from "./schema";

/** Either an address to send the customer to, or why not. */
export type PayResult = { url: string } | { message: string };

const CLOSED: PayResult = { message: "Online payment is unavailable right now. Message us on WhatsApp for help." };

function explain(error: unknown): PayResult {
  if (error instanceof Refusal) return { message: `${error.message.charAt(0).toUpperCase()}${error.message.slice(1)}.` };
  console.error("Checkout failed", error);
  return { message: "The order could not be created. Please try again." };
}

async function start(request: PaymentRequest): Promise<PayResult> {
  const started = await initialiseTransaction({ email: request.email, amount: request.amount, reference: request.reference, callback_url: `${siteUrl()}/checkout/callback` });
  // If Paystack cannot be reached, the saved order's page offers another attempt.
  return { url: started?.authorization_url.startsWith("https://checkout.paystack.com/") ? started.authorization_url : `/checkout/${request.order_id}?notice=unstarted` };
}

export async function pay(input: CheckoutInput): Promise<PayResult> {
  const { db, user } = await requireUser("/checkout");
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { message: "Check your cart and delivery choice, then try again." };
  if (!(await paymentsOpen())) return CLOSED;
  let request: PaymentRequest;
  try { request = await placeOrder(db, user.id, parsed.data); } catch (error) { return explain(error); }
  return start(request);
}

export async function payAgain(orderId: string): Promise<PayResult> {
  const { db, user } = await requireUser(`/checkout/${encodeURIComponent(orderId)}`);
  if (!docId.safeParse(orderId).success) return { message: "Order not found." };
  if (!(await paymentsOpen())) return CLOSED;
  const order = await customerOrder(db, user.id, orderId);
  if (!order) return { message: "Order not found." };
  // The last attempt may have gone through since the page was loaded, so ask before charging again.
  const last = order.payments.at(-1);
  if (last) await settle(last.reference);
  if ((await customerOrder(db, user.id, orderId))?.payment_status === "paid") redirect(`/checkout/${orderId}`);
  let request: PaymentRequest;
  try { request = await retryPayment(db, user.id, orderId); } catch (error) { return explain(error); }
  return start(request);
}
