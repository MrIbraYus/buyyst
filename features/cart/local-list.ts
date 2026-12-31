"use client";
import { useSyncExternalStore } from "react";

export type CartLine = { variantId: string; quantity: number; saved?: boolean };

/** Small localStorage-backed store for the guest cart and wishlist. */
function createStore<T>(key: string, valid: (v: unknown) => v is T) {
  const EMPTY: T[] = [];
  let raw: string | null = null;
  let cache: T[] = EMPTY;
  const listeners = new Set<() => void>();
  const read = () => {
    const next = window.localStorage.getItem(key);
    if (next !== raw) {
      raw = next;
      try {
        const parsed: unknown = JSON.parse(next ?? "[]");
        cache = Array.isArray(parsed) ? parsed.filter(valid) : EMPTY;
      } catch {
        cache = EMPTY;
      }
    }
    return cache;
  };
  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    window.addEventListener("storage", fn);
    return () => { listeners.delete(fn); window.removeEventListener("storage", fn); };
  };
  return {
    write(update: (items: T[]) => T[]) {
      window.localStorage.setItem(key, JSON.stringify(update(read()).slice(0, 100)));
      listeners.forEach((fn) => fn());
    },
    // null on the server and during hydration, so "empty" is never flashed over a full list.
    useItems: () => useSyncExternalStore<T[] | null>(subscribe, read, () => null),
  };
}

export const cartStore = createStore("buyyst-cart", (v): v is CartLine =>
  typeof v === "object" && v !== null && typeof (v as CartLine).variantId === "string" && Number.isInteger((v as CartLine).quantity));
export const wishlistStore = createStore("buyyst-wishlist", (v): v is string => typeof v === "string");

export function addToCart(variantId: string, quantity: number) {
  cartStore.write((lines) => {
    const existing = lines.find((l) => l.variantId === variantId);
    if (!existing) return [...lines, { variantId, quantity }];
    return lines.map((l) => (l === existing ? { ...l, saved: false, quantity: Math.min(99, l.quantity + quantity) } : l));
  });
}
