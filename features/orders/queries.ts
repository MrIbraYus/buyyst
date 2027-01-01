import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { row, rows } from "@/lib/db";
import type { Order } from "@/lib/types";

const newest = (a: Order, b: Order) => b.created_at.localeCompare(a.created_at);

export async function customerOrders(db: Firestore, userId: string) {
  return (await rows<Order>(db.collection("orders").where("user_id", "==", userId))).sort(newest);
}

/** Filtered by owner, even for staff: this is the customer's own area. */
export async function customerOrder(db: Firestore, userId: string, id: string) {
  const order = await row<Order>(db, "orders", id);
  return order?.user_id === userId ? order : null;
}

/** Paid pre-ordered items that have not arrived. */
export const waitingPreorders = (orders: Order[]) =>
  orders.filter((o) => o.payment_status === "paid").flatMap((order) =>
    order.order_items.filter((i) => i.is_preorder && (i.fulfilment_status === "order_received" || i.fulfilment_status === "awaiting_availability")).map((i) => ({ ...i, order })));
