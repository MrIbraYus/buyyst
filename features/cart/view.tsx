"use client";
import Image from "next/image";
import Link from "next/link";
import { Minus, Package, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/storefront/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MOTION } from "@/lib/motion";
import { cedis, day } from "@/lib/format";
import { quoteCart, type CartLine } from "./actions";
import { addToCart, removeFromCart, setQuantity, useCart } from "./store";

/**
 * The cart with live prices. `lines` is null only until there is something to show: while a change is being priced,
 * the last prices stay on screen with the new quantities, so the page does not blink.
 */
export function useQuote() {
  const cart = useCart();
  const key = cart ? JSON.stringify(cart.items) : null;
  const [quote, setQuote] = useState<{ key: string; lines: CartLine[] | "failed" }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (key === null) return;
    let current = true;
    quoteCart(JSON.parse(key))
      .then((lines) => current && setQuote({ key, lines }))
      .catch(() => current && setQuote({ key, lines: "failed" }));
    return () => { current = false; };
  }, [key, attempt]);
  const failed = quote?.key === key && quote.lines === "failed";
  const known = quote && quote.lines !== "failed" ? quote.lines : [];
  const shown = cart?.items.map((item) => {
    const line = known.find((l) => l.variantId === item.variantId);
    return line && { ...line, quantity: item.quantity };
  });
  const lines = !failed && shown?.every((line) => line !== undefined) ? (shown as CartLine[]) : null;
  return { items: cart?.items ?? null, lines, failed, retry: () => { setQuote(undefined); setAttempt((n) => n + 1); } };
}

export const subtotalOf = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

export function readyText([from, to]: CartLine["ready"]) {
  if (!from) return "Ready in an estimated 5–14 days";
  return to && to !== from ? `Expected ${day(from)} to ${day(to)}` : `Expected ${day(from)}`;
}

export function CartView() {
  const { items, lines, failed, retry } = useQuote();
  const [removed, setRemoved] = useState<{ variantId: string; quantity: number; name: string }>();
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(undefined), MOTION.undo);
    return () => clearTimeout(timer);
  }, [removed]);
  const undo = removed && (
    <p role="status" className="mb-3 flex animate-rise items-center gap-3 rounded-card bg-forest py-1 pr-1 pl-4 text-sm text-lace">
      <span className="min-w-0 flex-1 truncate">Removed {removed.name}</span>
      <Button variant="accent" onClick={() => { addToCart(removed.variantId, removed.quantity); setRemoved(undefined); }}>Undo</Button>
    </p>
  );
  if (failed) return <EmptyState title="We could not load your cart"><Button onClick={retry} className="mt-3">Try again</Button></EmptyState>;
  if (items && !items.length) return <>{undo}<EmptyState icon={ShoppingBag} title="Your cart is empty"><Link href="/shop" className="font-semibold underline">Browse the shop</Link></EmptyState></>;
  if (!lines) return <div role="status" className="space-y-3"><span className="sr-only">Loading your cart</span><Skeleton className="h-28" /><Skeleton className="h-28" /></div>;

  const blocked = lines.some((l) => l.problem);
  return (
    <>
      {undo}
      <ul className="space-y-3">
        {lines.map((l) => (
          <li key={l.variantId} className="flex gap-3 rounded-card border bg-surface p-3">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-control bg-muted">
              {l.image ? <Image src={l.image} alt="" fill sizes="80px" className="object-cover" /> : <Package aria-hidden className="absolute inset-0 m-auto size-6 text-muted-foreground" />}
            </div>
            <div className="min-w-0 flex-1">
              {l.slug ? <Link href={`/product/${l.slug}`} className="line-clamp-2 font-semibold">{l.name}</Link> : <p className="font-semibold">{l.name}</p>}
              {l.option && <p className="text-sm text-muted-foreground">{l.option}</p>}
              {l.price > 0 && <p className="font-display font-bold">{cedis(l.price)}</p>}
              {l.preorder && <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Badge variant="preorder">Pre-order</Badge>{readyText(l.ready)}</p>}
              {l.problem && <p role="alert" className="mt-1 text-sm text-destructive">{l.problem}</p>}
              <div className="mt-2 flex items-center gap-2">
                <Button variant="outline" size="icon" aria-label={`Fewer ${l.name}`} disabled={l.quantity <= 1} onClick={() => setQuantity(l.variantId, l.quantity - 1)}><Minus /></Button>
                <span key={l.quantity} className="w-8 animate-pop text-center font-bold">{l.quantity}</span>
                <Button variant="outline" size="icon" aria-label={`More ${l.name}`} disabled={l.quantity >= 99 || !!l.problem} onClick={() => setQuantity(l.variantId, l.quantity + 1)}><Plus /></Button>
                <Button variant="ghost" size="icon" aria-label={`Remove ${l.name}`} className="ml-auto" onClick={() => { setRemoved({ variantId: l.variantId, quantity: l.quantity, name: l.name }); removeFromCart(l.variantId); }}><Trash2 /></Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-5 rounded-card border bg-surface p-5">
        <p className="flex justify-between font-display text-lg font-bold"><span>Subtotal</span><span>{cedis(subtotalOf(lines))}</span></p>
        <p className="mt-1 text-sm text-muted-foreground">One delivery fee per order, shown at checkout before you pay. <Link href="/info/delivery" className="underline">Delivery fees</Link></p>
        {lines.some((l) => l.preorder) && lines.some((l) => !l.preorder) && <p className="mt-2 text-sm text-muted-foreground">Your cart mixes in-stock and pre-order items. They may be ready at different times.</p>}
        {blocked ? <Button size="lg" className="mt-4 w-full" disabled>Fix the items above to continue</Button>
          : <Button asChild size="lg" className="mt-4 w-full"><Link href="/checkout">Checkout</Link></Button>}
      </div>
    </>
  );
}
