import type { FulfilmentStatus, PaymentStatus } from "@/lib/types";

export type { FulfilmentStatus, PaymentStatus };

export const FULFILMENT_LABEL: Record<FulfilmentStatus, string> = {
  order_received: "Order received", processing: "Processing", awaiting_availability: "Awaiting availability", product_available: "Product available",
  ready_for_pickup: "Ready for pickup", ready_for_delivery: "Ready for delivery", out_for_delivery: "Out for delivery", completed: "Completed", cancelled: "Cancelled",
};
export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: "Payment pending", paid: "Paid", failed: "Payment failed", refunded: "Refunded", partially_refunded: "Partly refunded",
};

export const paymentLabel = (order: { payment_status: PaymentStatus; refunded_minor?: number }) =>
  order.payment_status === "paid" && order.refunded_minor ? PAYMENT_LABEL.partially_refunded : PAYMENT_LABEL[order.payment_status];

export const statusTone = (status: FulfilmentStatus) =>
  status === "cancelled" ? "neutral" : status === "awaiting_availability" ? "preorder" : status === "order_received" || status === "processing" ? "info" : "available";
