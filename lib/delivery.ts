// The one rule for what delivery costs. The checkout shows it and the server charges it. Money is pesewas.

export const DELIVERY_TYPES = { standard: "Standard area rate", free_kumasi: "Free in selected Kumasi areas", custom: "Custom minimum" } as const;
export type DeliveryType = keyof typeof DELIVERY_TYPES;
export const DELIVERY_CHOICES = (Object.keys(DELIVERY_TYPES) as DeliveryType[]).map((value) => ({
  value, label: DELIVERY_TYPES[value],
  hint: { standard: "Customer sees: delivery depends on your area.", free_kumasi: "Customer sees: free delivery in selected Kumasi areas.", custom: "Customer sees: one delivery charge, at least this amount." }[value],
}));

/** The group of areas in which "free in Kumasi" products are delivered free. */
export const FREE_GROUP = "Kumasi core";

export type DeliveryLine = { type?: DeliveryType; minimum?: number | null };
export type DeliveryArea = { fee_minor: number | null; free_zone?: string | null };
export type DeliveryReason = "pickup" | "free" | "area" | "minimum" | "agreed";
/** `fee` is null when it has to be agreed with the customer; `minimum` is the least it can then be. */
export type DeliveryQuote = { fee: number | null; reason: DeliveryReason; minimum: number | null };

export const DELIVERY_REASON: Record<DeliveryReason, string> = {
  pickup: "Collecting from a pickup point is free.",
  free: "Free delivery for these items in your area.",
  area: "One delivery charge for your area.",
  minimum: "One delivery charge, set by the largest item.",
  agreed: "We will agree the delivery fee with you. It is paid separately.",
};

/** One charge for the whole order, never one per item. `area` is null when no listed area was chosen. */
export function quoteDelivery(method: "delivery" | "pickup", area: DeliveryArea | null, lines: DeliveryLine[]): DeliveryQuote {
  if (method === "pickup") return { fee: 0, reason: "pickup", minimum: null };
  const minimum = Math.max(0, ...lines.map((l) => (l.type === "custom" ? l.minimum ?? 0 : 0))) || null;
  const free = area?.free_zone === FREE_GROUP && lines.length > 0 && lines.every((l) => l.type === "free_kumasi");
  if (free) return { fee: 0, reason: "free", minimum: null };
  if (!area || area.fee_minor === null) return { fee: null, reason: "agreed", minimum };
  return minimum !== null && minimum > area.fee_minor ? { fee: minimum, reason: "minimum", minimum } : { fee: area.fee_minor, reason: "area", minimum };
}
