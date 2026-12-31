export type Availability = "in_stock" | "preorder" | "out_of_stock" | "coming_soon";

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  in_stock: "Ready now", preorder: "Preorder", out_of_stock: "Out of stock", coming_soon: "Coming soon",
};
const RANK: Availability[] = ["in_stock", "preorder", "coming_soon", "out_of_stock"];

/** A product shows the most purchasable state among its variants. */
export function summariseAvailability(states: Availability[]): Availability {
  return RANK.find((s) => states.includes(s)) ?? "out_of_stock";
}
export const canPurchase = (a: Availability) => a === "in_stock" || a === "preorder";
