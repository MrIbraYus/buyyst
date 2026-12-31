"use client";
import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/storefront/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { AVAILABILITY_LABEL } from "@/features/catalogue/availability";
import { formatMoney } from "@/lib/utilities/money";
import { priceCart } from "./actions";
import { cartStore } from "./local-list";
import { summariseCart, type PricedLine } from "./totals";

export function usePricedCart() {
  const lines = cartStore.useItems();
  const key = lines?.map((l) => l.variantId).sort().join(",") ?? null;
  const [result, setResult] = useState<{ key: string; priced: PricedLine[] | null }>();
  useEffect(() => {
    if (key === null) return;
    let live = true;
    const done = (priced: PricedLine[] | null) => { if (live) setResult({ key, priced }); };
    if (!key) queueMicrotask(() => done([]));
    else priceCart(key.split(",")).then(done, () => done(null));
    return () => { live = false; };
  }, [key]);
  const ready = lines !== null && result?.key === key;
  return { lines, priced: ready ? result!.priced : undefined };
}

type Row = ReturnType<typeof summariseCart>["ready"][number];

function Line({ row }: { row: Row }) {
  const set = (patch: Partial<Row> | null) => cartStore.write((all) =>
    patch ? all.map((l) => (l.variantId === row.variantId ? { ...l, ...patch } : l)) : all.filter((l) => l.variantId !== row.variantId));
  const item = row.item;
  return (
    <li className="flex gap-3 rounded-card border bg-surface p-3">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-control bg-muted">
        {item?.image && <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />}
      </div>
      <div className="grid min-w-0 flex-1 gap-1 text-sm">
        {item ? <Link href={`/product/${item.slug}`} className="truncate font-semibold">{item.title}</Link> : <span className="font-semibold">No longer listed</span>}
        <span className="text-muted-foreground">{[item?.label, item && AVAILABILITY_LABEL[item.availability]].filter(Boolean).join(" · ")}</span>
        {item && <span className="font-bold">{formatMoney(item.unitMinor * row.quantity)}</span>}
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" aria-label="Decrease quantity" disabled={row.quantity <= 1} onClick={() => set({ quantity: row.quantity - 1 })} className="grid size-9 place-content-center rounded-full border disabled:opacity-40"><Minus className="size-4" /></button>
          <span className="w-8 text-center" aria-label="Quantity">{row.quantity}</span>
          <button type="button" aria-label="Increase quantity" disabled={row.quantity >= 99} onClick={() => set({ quantity: row.quantity + 1 })} className="grid size-9 place-content-center rounded-full border disabled:opacity-40"><Plus className="size-4" /></button>
          <button type="button" onClick={() => set({ saved: !row.saved })} className="min-h-9 px-2 font-semibold underline">{row.saved ? "Move to cart" : "Save for later"}</button>
          <button type="button" aria-label="Remove" onClick={() => set(null)} className="ml-auto grid size-9 place-content-center"><Trash2 className="size-4" /></button>
        </div>
      </div>
    </li>
  );
}

export function CartView() {
  const { lines, priced } = usePricedCart();
  if (lines === null || priced === undefined) return <p role="status">Loading your cart…</p>;
  if (!lines.length) {
    return (
      <EmptyState title="Your cart is empty">
        <Link href="/shop" className="font-semibold underline">Browse products</Link>
      </EmptyState>
    );
  }
  if (priced === null) return <EmptyState title="Prices could not be checked">Your items are saved. Please try again shortly.</EmptyState>;
  const cart = summariseCart(lines, priced);
  const groups: [string, Row[]][] = [["Ready for delivery", cart.ready], ["Preorder items", cart.preorder], ["Unavailable", cart.unavailable], ["Saved for later", cart.saved]];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="grid content-start gap-6">
        {groups.filter(([, rows]) => rows.length).map(([title, rows]) => (
          <section key={title} className="grid gap-2">
            <h2 className="font-bold">{title}</h2>
            <ul className="grid gap-2">{rows.map((r) => <Line key={r.variantId} row={r} />)}</ul>
          </section>
        ))}
      </div>
      <aside className="grid content-start gap-3 rounded-card border bg-surface p-4">
        <p className="flex justify-between font-bold"><span>Subtotal</span><span>{formatMoney(cart.subtotalMinor)}</span></p>
        <p className="text-sm text-muted-foreground">Delivery is added at checkout.</p>
        {cart.subtotalMinor > 0 && <Link href="/checkout" className={buttonVariants()}>Go to checkout</Link>}
      </aside>
    </div>
  );
}
