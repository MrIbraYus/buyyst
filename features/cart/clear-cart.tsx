"use client";
import { useEffect } from "react";
import { cartStore } from "./local-list";

/** Empties the bought items once the server shows the payment succeeded. "Saved for later" stays. */
export function ClearCart() {
  const loaded = cartStore.useItems() !== null;
  useEffect(() => { if (loaded) cartStore.write((all) => all.filter((l) => l.saved)); }, [loaded]);
  return null;
}
