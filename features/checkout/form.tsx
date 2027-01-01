"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ItemPicture } from "@/features/orders/item-picture";
import { readyText, subtotalOf, useQuote } from "@/features/cart/view";
import { DELIVERY_REASON, isOtherArea, quoteDelivery, usualFee, type DeliveryRates } from "@/lib/delivery";
import { cedis } from "@/lib/format";
import { pay, payAgain, type PayResult } from "./actions";

type Address = { id: string; recipient_name: string; street: string; city: string; region: string; is_default: boolean; zone_id?: string | null };
type Zone = { id: string; name: string; region: string; fee_minor: number | null; free_zone?: string | null; estimated_period: string | null };
type Pickup = { id: string; name: string; address: string; opening_hours: string; contact_phone: string; instructions: string };

const option = "flex cursor-pointer gap-3 rounded-control border border-input p-4 has-checked:border-primary has-checked:bg-muted";

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mt-6"><h2 className="mb-3 text-lg font-bold">{title}</h2>{children}</section>;
}

export function CheckoutForm({ addresses, zones, rates, pickups, preferredPickup, ready, open }: {
  addresses: Address[]; zones: Zone[]; rates: DeliveryRates; pickups: Pickup[]; preferredPickup: string | null; ready: boolean; open: boolean;
}) {
  const { items, lines, failed, retry } = useQuote();
  const [checkoutId] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""));
  const [picked, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [addressId, setAddressId] = useState(addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id ?? "");
  // Null until changed here: the area saved with the address is used.
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [areaName, setAreaName] = useState<string | null>(null);
  const [pickupId, setPickupId] = useState(pickups.find((p) => p.id === preferredPickup)?.id ?? pickups[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();
  const router = useRouter();

  if (failed) return <EmptyState title="We could not load your cart"><Button onClick={retry} className="mt-3">Try again</Button></EmptyState>;
  if (items && !items.length) return <EmptyState title="Your cart is empty"><Link href="/shop" className="font-semibold underline">Browse the shop</Link></EmptyState>;
  if (!items || !lines) return <Skeleton className="mt-6 h-64" />;

  const collectOnly = lines.some((l) => l.delivery.type === "pickup_only");
  const method = collectOnly ? "pickup" : picked;
  const address = addresses.find((a) => a.id === addressId);
  const areas = zones.filter((z) => z.region === address?.region);
  const words = search.trim().toLowerCase();
  // The chosen point stays on screen, so a search never hides what will be used.
  const points = pickups.filter((p) => p.id === pickupId || `${p.name} ${p.address}`.toLowerCase().includes(words));
  // Only an area the customer picked: a general address must not count as a free-delivery area.
  const zone = areas.find((z) => z.id === (zoneId ?? address?.zone_id));
  const other = !!zone && isOtherArea(zone.name);
  const named = areaName ?? (other && zone.id === address?.zone_id ? address.city : "");
  const subtotal = subtotalOf(lines);
  const quote = quoteDelivery(method, zone ?? null, lines.map((l) => l.delivery));
  const choosing = method === "delivery" && areas.length > 0 && !zone;
  const usual = quote.fee === null && zone ? usualFee(zone.region, rates, quote.minimum) : null;
  const feeText = choosing ? "Choose your area" : quote.fee === null ? "Delivery fee to be agreed" : quote.fee === 0 ? "Free" : cedis(quote.fee);
  const due = subtotal + (quote.fee ?? 0);

  const missing = lines.some((l) => l.problem) ? "Some items in your cart need attention."
    : !ready ? "Add your name and phone number above."
    : method === "delivery" && !address ? "Add a delivery address."
    : method === "delivery" && areas.length && !zone ? "Choose your delivery area."
    : method === "delivery" && other && named.trim().length < 2 ? "Enter the name of your area."
    : method === "pickup" && !pickupId ? (pickups.length ? "Choose a pickup point." : "These items are collected only, and no pickup point is available right now.") : null;

  const submit = () => start(async () => {
    setMessage(undefined);
    const result = await pay({
      checkout_id: checkoutId, items, method,
      address_id: method === "delivery" ? addressId : null, zone_id: method === "delivery" ? zone?.id ?? null : null, area_name: method === "delivery" && other ? named.trim() : null, pickup_id: method === "pickup" ? pickupId : null,
      expected_total: due,
    });
    if ("url" in result) window.location.assign(result.url);
    else {
      setMessage(result.message);
      // Fetches today's prices and fees again, so the total on screen is the one that would be charged.
      retry();
      router.refresh();
    }
  });

  return (
    <>
      <Step title="Delivery or pickup">
        <div className="grid grid-cols-2 gap-3">
          {([...(collectOnly ? [] : ["delivery" as const]), ...(pickups.length ? ["pickup" as const] : [])]).map((m) => (
            <label key={m} className={option}><input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="accent-primary" /><span className="font-semibold">{m === "delivery" ? "Delivery" : "Pickup"}</span></label>
          ))}
        </div>
        {collectOnly && <p className="mt-2 text-sm text-muted-foreground">{DELIVERY_REASON.pickup_only}</p>}
      </Step>

      {method === "delivery" ? (
        <Step title="Delivery address">
          <div className="space-y-2">
            {addresses.map((a) => (
              <label key={a.id} className={option}>
                <input type="radio" name="address" checked={a.id === addressId} onChange={() => { setAddressId(a.id); setZoneId(null); setAreaName(null); }} className="accent-primary" />
                <span><span className="block font-semibold">{a.recipient_name}</span><span className="text-sm">{[a.street, a.city, a.region].filter(Boolean).join(", ")}</span></span>
              </label>
            ))}
          </div>
          <Button asChild variant="outline" className="mt-3"><Link href="/account/addresses/new?next=/checkout">Add a new address</Link></Button>
          {areas.length > 0 && (
            <label className="mt-4 grid gap-1.5 text-sm font-semibold">Delivery area
              <select value={zone?.id ?? ""} onChange={(e) => setZoneId(e.target.value)} className="h-12 rounded-control border border-input bg-surface px-3 text-base font-normal">
                <option value="">Choose your area</option>
                {areas.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
            </label>
          )}
          {other && (
            <label className="mt-3 grid gap-1.5 text-sm font-semibold">Name of your area
              <input value={named} onChange={(e) => setAreaName(e.target.value)} maxLength={80} required placeholder="Town or neighbourhood" className="h-12 rounded-control border border-input bg-surface px-3 text-base font-normal" />
            </label>
          )}
          {zone?.estimated_period && <p className="mt-2 text-sm text-muted-foreground">Estimated delivery: {zone.estimated_period}. Timing starts once your order is ready.</p>}
          {address && quote.fee === null && !choosing && <p className="mt-3 rounded-control bg-tangerine/20 p-3 text-sm">Delivery is paid separately. We will call you to agree the fee before delivering, or you can ask us for a quote before paying.</p>}
        </Step>
      ) : (
        <Step title="Pickup point">
          {pickups.length > 5 && (
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by town or courier" aria-label="Search pickup points" className="mb-3 h-12 w-full rounded-control border border-input bg-surface px-4 text-base" />
          )}
          {words && !points.some((p) => `${p.name} ${p.address}`.toLowerCase().includes(words)) && <p className="mb-2 text-sm text-muted-foreground">No pickup point matches that search.</p>}
          <div className="max-h-96 space-y-2 overflow-y-auto">
            {points.map((p) => (
              <label key={p.id} className={option}>
                <input type="radio" name="pickup" checked={p.id === pickupId} onChange={() => setPickupId(p.id)} className="accent-primary" />
                <span className="text-sm"><span className="block text-base font-semibold">{p.name}</span>{p.address}<br />{p.opening_hours} · {p.contact_phone}{p.instructions && <span className="block text-muted-foreground">{p.instructions}</span>}</span>
              </label>
            ))}
          </div>
        </Step>
      )}

      <Step title="Order summary">
        <div className="rounded-card border bg-surface p-5">
          <ul className="space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.variantId} className="flex items-center gap-3"><ItemPicture url={l.image ?? null} />
                <span className="min-w-0 flex-1">{l.quantity} × {l.name}{l.option && ` (${l.option})`}{l.preorder && <span className="block text-muted-foreground">Pre-order. {readyText(l.ready)}</span>}{l.problem && <span className="block text-destructive">{l.problem}</span>}</span>
                <span className="shrink-0">{cedis(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t pt-4">
            <div className="flex justify-between text-sm"><dt>Subtotal</dt><dd>{cedis(subtotal)}</dd></div>
            <div className="flex justify-between text-sm"><dt>Delivery</dt><dd>{feeText}</dd></div>
            <div className="flex justify-between font-display text-lg font-bold"><dt>{quote.fee === null ? "Pay now (items only)" : "Pay now"}</dt><dd>{cedis(due)}</dd></div>
          </dl>
          <p aria-live="polite" className="mt-2 text-sm text-muted-foreground">{choosing ? "Choose your area to see the delivery fee." : DELIVERY_REASON[quote.reason]}{usual && ` It is usually ${cedis(usual[0])} to ${cedis(usual[1])} in your region.`}</p>
          {(message || missing) && <p role="alert" className="mt-3 text-sm text-destructive">{message ?? missing}</p>}
          <Button size="lg" className="mt-4 w-full" disabled={pending || !!missing || !open || !checkoutId} onClick={submit}>{pending ? "Please wait…" : "Pay with Mobile Money or card"}</Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">{open ? "You will pay securely on Paystack. Buyyst never sees your card or PIN." : "Online payment is unavailable right now."}</p>
          <p className="mt-2 text-center text-xs text-muted-foreground">You must be 18 or older to order. Read our <Link href="/info/terms" className="underline">terms</Link>, <Link href="/info/returns" className="underline">returns</Link> and <Link href="/info/preorder-policy" className="underline">pre-order</Link> policies before you pay.</p>
        </div>
      </Step>
    </>
  );
}

export function PayAgain({ orderId }: { orderId: string }) {
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <>
      <Button size="lg" className="w-full" disabled={pending} onClick={() => start(async () => {
        const result: PayResult | undefined = await payAgain(orderId);
        if (!result) return;
        if ("url" in result) window.location.assign(result.url);
        else setMessage(result.message);
      })}>{pending ? "Please wait…" : "Pay now"}</Button>
      {message && <p role="alert" className="mt-2 text-sm text-destructive">{message}</p>}
    </>
  );
}
