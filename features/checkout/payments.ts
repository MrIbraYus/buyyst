import "server-only";
import { getBusiness } from "@/features/catalogue/queries";
import { confirmPayment, failPayment, orderOfPayment } from "@/features/orders/service";
import { firebase, requireFirebase } from "@/lib/firebase";
import { paystackKey, verifyTransaction } from "@/lib/paystack";

/** Open with a payment key, a database, and the Super Admin's switch left on. */
export const paymentsOpen = async () => Boolean(paystackKey() && firebase()) && (await getBusiness()).onlinePayments;

/** Asks Paystack what happened and records it. Returns the order, or null for a reference we do not know. */
export async function settle(reference: string): Promise<string | null> {
  const { db } = requireFirebase();
  const orderId = await orderOfPayment(db, reference);
  if (!orderId) return null;
  const result = await verifyTransaction(reference);
  if (!result || result.reference !== reference) return orderId;
  if (result.status === "success") {
    await confirmPayment(db, reference, result.amount, result.currency, result.channel);
  } else if (result.status === "failed" || result.status === "reversed") {
    await failPayment(db, reference);
  }
  // "abandoned" and "pending" stay open: the customer may still approve it on their phone.
  return orderId;
}
