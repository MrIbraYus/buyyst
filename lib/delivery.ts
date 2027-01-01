// The one rule for what delivery costs. The checkout shows it and the server charges it. Money is pesewas.

export const DELIVERY_TYPES = { standard: "Standard delivery", free_kumasi: "Free delivery within Kumasi", free_nationwide: "Free nationwide delivery", custom: "Custom delivery fee", pickup_only: "Pickup only" } as const;
export type DeliveryType = keyof typeof DELIVERY_TYPES;
export const DELIVERY_CHOICES = (Object.keys(DELIVERY_TYPES) as DeliveryType[]).map((value) => ({
  value, label: DELIVERY_TYPES[value],
  hint: {
    standard: "Customer pays the fee for their area.",
    free_kumasi: "No fee in the Kumasi areas marked as free. Elsewhere the area fee applies.",
    free_nationwide: "No delivery fee anywhere.",
    custom: "For large items. Customer pays this or the area fee, whichever is higher.",
    pickup_only: "Cannot be delivered. Customer collects it from a pickup point.",
  }[value],
}));

/** The group of areas in which "free in Kumasi" products are delivered free. */
export const FREE_GROUP = "Kumasi core";

export type DeliveryLine = { type?: DeliveryType; minimum?: number | null };
export type DeliveryArea = { fee_minor: number | null; free_zone?: string | null };
export type DeliveryReason = "pickup" | "pickup_only" | "free" | "area" | "minimum" | "agreed";
/** `fee` is null when it has to be agreed with the customer; `minimum` is the least it can then be. */
export type DeliveryQuote = { fee: number | null; reason: DeliveryReason; minimum: number | null };

export const DELIVERY_REASON: Record<DeliveryReason, string> = {
  pickup: "Collecting from a pickup point is free.",
  free: "Free delivery for these items in your area.",
  area: "One delivery charge for your area.",
  minimum: "One delivery charge, set by the largest item.",
  agreed: "We will agree the delivery fee with you. It is paid separately.",
  pickup_only: "Something here can only be collected from a pickup point.",
};

/** One charge for the whole order, never one per item. `area` is null when no listed area was chosen. */
export function quoteDelivery(method: "delivery" | "pickup", area: DeliveryArea | null, lines: DeliveryLine[]): DeliveryQuote {
  if (method === "pickup") return { fee: 0, reason: "pickup", minimum: null };
  if (lines.some((l) => l.type === "pickup_only")) return { fee: null, reason: "pickup_only", minimum: null };
  const minimum = Math.max(0, ...lines.map((l) => (l.type === "custom" ? l.minimum ?? 0 : 0))) || null;
  const inFreeArea = area?.free_zone === FREE_GROUP;
  const free = lines.length > 0 && lines.every((l) => l.type === "free_nationwide" || (inFreeArea && l.type === "free_kumasi"));
  if (free) return { fee: 0, reason: "free", minimum: null };
  if (!area || area.fee_minor === null) return { fee: null, reason: "agreed", minimum };
  return minimum !== null && minimum > area.fee_minor ? { fee: minimum, reason: "minimum", minimum } : { fee: area.fee_minor, reason: "area", minimum };
}

/** The catch-all area of a region. Choosing it means the customer has to say where they are. */
export const isOtherArea = (name: string) => name.startsWith("Other area");

/** The usual fee range where an area has no fixed fee, kept in Settings by staff. Pesewas. */
export type DeliveryRates = { ashanti_from_minor?: number | null; ashanti_to_minor?: number | null; other_from_minor?: number | null; other_to_minor?: number | null };

/** What the fee is likely to be before it is agreed. It is shown as a guide and never charged. */
export function usualFee(region: string, rates: DeliveryRates, minimum: number | null = null): [number, number] | null {
  const [from, to] = region === "Ashanti" ? [rates.ashanti_from_minor, rates.ashanti_to_minor] : [rates.other_from_minor, rates.other_to_minor];
  return from && to ? [Math.max(from, minimum ?? 0), Math.max(to, minimum ?? 0)] : null;
}

/** The one line a product may promise. `freeAreas` says whether any free Kumasi area is on show. */
export function deliveryBadge(type: DeliveryType | undefined, freeAreas: boolean): string | null {
  if (type === "free_nationwide") return "Free nationwide delivery";
  if (type === "free_kumasi" && freeAreas) return "Free Kumasi delivery";
  return type === "pickup_only" ? "Pickup only" : null;
}
