"use client";
import { useEffect } from "react";
import { syncCart } from "./actions";
import { readCart, useCart, writeCart } from "./store";

export function CartCount() {
  const count = useCart()?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;
  if (!count) return null;
  return <span key={count} className="animate-pop absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-tangerine px-1 text-[11px] font-bold text-forest">{count > 99 ? "99+" : count}<span className="sr-only"> items in cart</span></span>;
}

/** Keeps this device's cart in step with the account: merges on sign-in, forgets on sign-out. */
export function CartSync({ userId }: { userId: string | null }) {
  useEffect(() => {
    const { owner, items } = readCart();
    if (!userId) {
      if (owner) writeCart({ owner: null, items: [] });
      return;
    }
    // Only a guest's items are merged; another account's cart is never carried over.
    syncCart(owner ? [] : items).then((saved) => saved && writeCart({ owner: userId, items: saved })).catch(() => {});
  }, [userId]);
  return null;
}
