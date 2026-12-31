import { canPurchase, type Availability } from "@/features/catalogue/availability";

export type PricedLine = { variantId: string; slug: string; title: string; label: string; image: string | null; unitMinor: number; availability: Availability };

/** Groups a cart and totals only what can actually be bought, using server-supplied prices. */
export function summariseCart(lines: { variantId: string; quantity: number; saved?: boolean }[], priced: PricedLine[]) {
  const byId = new Map(priced.map((p) => [p.variantId, p]));
  const rows = lines.map((l) => ({ ...l, quantity: Math.max(1, Math.min(99, Math.trunc(l.quantity))), item: byId.get(l.variantId) }));
  const active = rows.filter((r) => !r.saved);
  const ready = active.filter((r) => r.item?.availability === "in_stock");
  const preorder = active.filter((r) => r.item?.availability === "preorder");
  const unavailable = active.filter((r) => !r.item || !canPurchase(r.item.availability));
  const subtotalMinor = [...ready, ...preorder].reduce((sum, r) => sum + r.item!.unitMinor * r.quantity, 0);
  return { ready, preorder, unavailable, saved: rows.filter((r) => r.saved), subtotalMinor };
}
