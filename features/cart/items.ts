import type { CartItem } from "./schema";

export const addItem = (items: CartItem[], variantId: string, quantity: number) => {
  const found = items.find((i) => i.variantId === variantId);
  return found
    ? items.map((i) => (i === found ? { variantId, quantity: Math.min(i.quantity + quantity, 99) } : i))
    : [...items, { variantId, quantity }].slice(0, 50);
};

/** Joins a guest's cart to the saved one. The larger quantity wins, so signing in twice never doubles anything. */
export const mergeItems = (saved: CartItem[], guest: CartItem[]) => {
  const all = new Map(saved.map((i) => [i.variantId, i.quantity]));
  for (const i of guest) all.set(i.variantId, Math.max(all.get(i.variantId) ?? 0, i.quantity));
  return [...all].slice(0, 50).map(([variantId, quantity]) => ({ variantId, quantity }));
};
