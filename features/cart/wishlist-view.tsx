"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/products/product-card";
import { EmptyState } from "@/components/storefront/empty-state";
import type { ProductSummary } from "@/features/catalogue/queries";
import { productsByIds } from "./actions";
import { wishlistStore } from "./local-list";

export function WishlistView() {
  const ids = wishlistStore.useItems();
  const key = ids?.join(",") ?? null;
  const [result, setResult] = useState<{ key: string; items: ProductSummary[] | null }>();
  useEffect(() => {
    if (!key) return;
    let live = true;
    productsByIds(key.split(",")).then(
      (items) => live && setResult({ key, items }),
      () => live && setResult({ key, items: null }));
    return () => { live = false; };
  }, [key]);
  if (ids === null) return <p role="status">Loading your wishlist…</p>;
  if (!ids.length) return <EmptyState title="Nothing saved yet"><Link href="/shop" className="font-semibold underline">Browse products</Link></EmptyState>;
  if (result?.key !== key) return <p role="status">Loading your wishlist…</p>;
  if (!result.items) return <EmptyState title="Your wishlist could not be loaded">Your saved items are safe. Please try again shortly.</EmptyState>;
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {result.items.map((p) => (
        <li key={p.id} className="grid content-start gap-2">
          <ProductCard product={p} />
          <button type="button" onClick={() => wishlistStore.write((all) => all.filter((i) => i !== p.id))} className="min-h-9 text-sm font-semibold underline">Remove</button>
        </li>
      ))}
    </ul>
  );
}
