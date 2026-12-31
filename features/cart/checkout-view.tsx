"use client";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { PickupCard, type Pickup } from "@/components/storefront/pickup-card";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { checkout, type CheckoutState } from "@/features/checkout/actions";
import { REGIONS } from "@/features/checkout/schema";
import { formatMoney } from "@/lib/utilities/money";
import { usePricedCart } from "./cart-view";
import { summariseCart } from "./totals";

export type Address = { id: string; full_name: string; phone: string; street: string; area: string; city: string; region: string; is_default: boolean;
  ghana_post_gps?: string | null; landmark?: string | null; instructions?: string | null };
type Zone = { id: string; region: string; name: string; fee_minor: number; free_over_minor: number | null };
type Details = { full_name: string; phone: string; alt_phone: string };

const box = "grid gap-3 rounded-card border bg-surface p-4";
const control = "min-h-11 w-full min-w-0 rounded-control border bg-surface px-3 py-2 text-base font-normal";
const label = "grid min-w-0 gap-1 text-sm font-semibold";

const fromAddress = (a?: Address) => a ? { region: REGIONS.find((r) => r.toLowerCase() === a.region.toLowerCase()) ?? "", city: a.city, area: a.area, street: a.street,
  ghana_post_gps: a.ghana_post_gps ?? "", landmark: a.landmark ?? "", instructions: a.instructions ?? "" }
  : { region: "", city: "", area: "", street: "", ghana_post_gps: "", landmark: "", instructions: "" };

export function CheckoutView({ email, details, addresses, zones, pickups, paymentsOpen }: {
  email: string; details: Details; addresses: Address[]; zones: Zone[]; pickups: Pickup[]; paymentsOpen: boolean;
}) {
  const { lines, priced } = usePricedCart();
  const start = addresses.find((a) => a.is_default) ?? addresses[0];
  const [state, run, pending] = useActionState<CheckoutState, FormData>(checkout, {});
  const [values, setValues] = useState({ ...fromAddress(start), full_name: details.full_name || start?.full_name || "", phone: details.phone || start?.phone || "",
    alt_phone: details.alt_phone, whatsapp: "" });
  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [zoneId, setZoneId] = useState("");
  const [pickupId, setPickupId] = useState(pickups.length === 1 ? pickups[0].id : "");
  if (lines === null || priced === undefined) return <p role="status">Checking your cart…</p>;
  if (priced === null) return <EmptyState title="Prices could not be checked">Please try again shortly.</EmptyState>;
  const cart = summariseCart(lines, priced);
  if (!cart.subtotalMinor) return <EmptyState title="There is nothing to check out"><Link href="/cart" className="underline">Back to cart</Link></EmptyState>;

  const options = zones.filter((z) => z.region.toLowerCase() === values.region.toLowerCase());
  const zone = options.find((z) => z.id === zoneId);
  const fee = method === "pickup" ? 0 : zone ? (zone.free_over_minor !== null && cart.subtotalMinor >= zone.free_over_minor ? 0 : zone.fee_minor) : null;
  const items = [...cart.ready, ...cart.preorder].map((r) => ({ variant_id: r.variantId, quantity: r.quantity }));

  const field = (name: keyof typeof values, title: string, props: React.ComponentProps<"input"> = {}) => (
    <label className={label}>{title}<input name={name} value={values[name]} onChange={(e) => setValues({ ...values, [name]: e.target.value })} className={control} {...props} /></label>
  );

  // Submitted by hand so React does not clear the form when the server reports a mistake.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => run(data));
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_20rem]">
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <div className="grid min-w-0 content-start gap-4">
        <section className={box} aria-label="Your contact details">
          <h2 className="font-bold">Your contact details</h2>
          <p className="text-sm text-muted-foreground">We use your phone number to arrange delivery or pickup. Receipts go to {email}.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {field("full_name", "Full name", { required: true, autoComplete: "name" })}
            {field("phone", "Active phone number", { required: true, type: "tel", autoComplete: "tel" })}
            {field("alt_phone", "Another number (optional)", { type: "tel" })}
            {field("whatsapp", "WhatsApp number (optional)", { type: "tel" })}
          </div>
        </section>

        <fieldset className={box}>
          <legend className="sr-only">Delivery or pickup</legend>
          {(["delivery", "pickup"] as const).map((m) => (
            <label key={m} className="flex min-h-9 items-center gap-2 capitalize"><input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} />{m}</label>
          ))}
        </fieldset>

        <section className={box} aria-label="Your location">
          <h2 className="font-bold">{method === "delivery" ? "Delivery address" : "Where you are"}</h2>
          {addresses.length > 0 && (
            <label className={label}>Saved address
              <select defaultValue={start?.id} onChange={(e) => setValues({ ...values, ...fromAddress(addresses.find((a) => a.id === e.target.value)) })} className={control}>
                {addresses.map((a) => <option key={a.id} value={a.id}>{a.street}, {a.area}, {a.city}</option>)}
                <option value="">A new address</option>
              </select>
            </label>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>Region
              <select name="region" required value={values.region} onChange={(e) => { setValues({ ...values, region: e.target.value }); setZoneId(""); }} className={control}>
                <option value="">Choose…</option>{REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            {field("city", "City or town", { required: true })}
            {field("area", "Area or neighbourhood", { required: true })}
            {method === "delivery" && field("street", "Street address or house", { required: true })}
            {method === "delivery" && field("ghana_post_gps", "GhanaPost GPS (optional)")}
            {method === "delivery" && field("landmark", "Nearby landmark (optional)")}
          </div>
          {method === "delivery" && (
            <>
              <label className={label}>Delivery instructions (optional)<textarea name="instructions" rows={2} value={values.instructions} onChange={(e) => setValues({ ...values, instructions: e.target.value })} className={control} /></label>
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="save_address" defaultChecked={!addresses.length} />Save this as a new address</label>
              {options.length > 0 && (
                <label className={label}>Delivery area
                  <select name="zone_id" value={zoneId} onChange={(e) => setZoneId(e.target.value)} required className={control}>
                    <option value="">Choose…</option>
                    {options.map((z) => <option key={z.id} value={z.id}>{z.name} · {formatMoney(z.fee_minor)}</option>)}
                  </select>
                </label>
              )}
              {values.region && !options.length && <p className="text-sm">No delivery fee is set for your region yet. Choose pickup, or ask us about delivery.</p>}
            </>
          )}
        </section>

        {method === "pickup" && (
          <section className={box} aria-label="Pickup points">
            <h2 className="font-bold">Pickup points</h2>
            {pickups.length ? pickups.map((p) => (
              <div key={p.id} className="grid gap-1">
                <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="radio" name="pickup_id" value={p.id} checked={pickupId === p.id} onChange={() => setPickupId(p.id)} />Collect from {p.name}</label>
                <PickupCard place={p} />
              </div>
            )) : <p className="text-sm">No pickup point has been published yet.</p>}
          </section>
        )}
      </div>

      <aside className="grid content-start gap-2 rounded-card border bg-surface p-4 text-sm">
        <h2 className="text-base font-bold">Order summary</h2>
        {[...cart.ready, ...cart.preorder].map((r) => (
          <p key={r.variantId} className="flex justify-between gap-3"><span>{r.quantity} × {r.item!.title}{r.item!.availability === "preorder" && " (preorder)"}</span><span>{formatMoney(r.item!.unitMinor * r.quantity)}</span></p>
        ))}
        <p className="flex justify-between border-t pt-2"><span>Delivery</span><span>{fee === null ? "Not set" : formatMoney(fee)}</span></p>
        <p className="flex justify-between text-base font-bold"><span>Total</span><span>{fee === null ? "—" : formatMoney(cart.subtotalMinor + fee)}</span></p>
        {cart.preorder.length > 0 && <p className="rounded-control bg-muted p-3">Preorder items are delivered or collected after they arrive. See the <Link href="/preorder-policy" className="underline">preorder policy</Link>.</p>}
        {!paymentsOpen && <p className="rounded-control bg-muted p-3">Online payment is not open yet, so no order can be placed and nothing is charged.</p>}
        <label className="flex gap-2 py-1"><input type="checkbox" name="confirm" required />My contact and {method} details are correct.</label>
        <p role="alert" className="font-semibold empty:hidden">{state.message}</p>
        <Button type="submit" disabled={pending}>{pending ? "Please wait…" : paymentsOpen ? "Pay with Paystack (test mode)" : "Save my details"}</Button>
      </aside>
    </form>
  );
}
