export const STAGES = ["payment_confirmed", "preorder_received", "supplier_order_placed", "supplier_processing", "dispatched", "international_transit",
  "arrived_in_ghana", "quality_inspection", "available", "ready", "out_or_awaiting_collection", "fulfilled"] as const;

/**
 * Countdown text for a preorder. A date passing never implies the goods arrived:
 * only the stage set by staff does. Dates are YYYY-MM-DD, business timezone Africa/Accra (UTC+0).
 */
export function arrivalStatus(stage: string | null, from: string | null, to: string | null, today: string): string {
  const reached = STAGES.indexOf(stage as (typeof STAGES)[number]);
  if (stage === "fulfilled") return "Completed";
  if (reached >= STAGES.indexOf("available")) return "Product now available";
  if (reached >= STAGES.indexOf("arrived_in_ghana")) return "Arrived in Ghana";
  const last = to ?? from;
  if (!last) return "Arrival date to be confirmed";
  if (last < today) return "Delayed: awaiting update";
  const days = Math.round((Date.parse(from ?? last) - Date.parse(today)) / 86_400_000);
  if (days <= 0) return "Due now";
  return `${days} ${days === 1 ? "day" : "days"} to expected arrival`;
}
