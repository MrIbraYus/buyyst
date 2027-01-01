"use client";
import { useSyncExternalStore } from "react";
import { saveCart } from "./actions";
import { addItem } from "./items";
import { cartSchema, type CartItem } from "./schema";

/** `owner` is the account whose saved cart this mirrors; null for a guest. */
type Cart = { owner: string | null; items: CartItem[] };

const KEY = "buyyst.cart";
const EMPTY: Cart = { owner: null, items: [] };
const listeners = new Set<() => void>();
let cache: { raw: string | null; cart: Cart } = { raw: null, cart: EMPTY };

export function readCart(): Cart {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* Storage is blocked: the cart stays empty. */ }
  if (raw !== cache.raw) {
    let cart = EMPTY;
    try {
      const stored = JSON.parse(raw ?? "null");
      const items = cartSchema.safeParse(stored?.items);
      if (items.success) cart = { owner: typeof stored.owner === "string" ? stored.owner : null, items: items.data };
    } catch { /* A damaged cart is dropped. */ }
    cache = { raw, cart };
  }
  return cache.cart;
}

export function writeCart(cart: Cart) {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { return; }
  listeners.forEach((l) => l());
}

function change(items: CartItem[]) {
  const { owner } = readCart();
  writeCart({ owner, items });
  if (owner) saveCart(items).catch(() => {});
}

export const addToCart = (variantId: string, quantity: number) => change(addItem(readCart().items, variantId, quantity));
export const setQuantity = (variantId: string, quantity: number) => change(readCart().items.map((i) => (i.variantId === variantId ? { variantId, quantity } : i)));
export const removeFromCart = (...ids: string[]) => change(readCart().items.filter((i) => !ids.includes(i.variantId)));

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

/** null until the browser has been read. */
export const useCart = () => useSyncExternalStore<Cart | null>(subscribe, readCart, () => null);
