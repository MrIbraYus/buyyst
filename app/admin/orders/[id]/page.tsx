import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { addNote, recordAgreedFee, recordRefund, updateItems } from "@/features/admin/actions";
import { PageHeader } from "@/features/admin/list";
import { canMove, FULFILMENT_LABEL, paymentLabel, type FulfilmentStatus } from "@/features/orders/status";
import { ItemPicture } from "@/features/orders/item-picture";
import { Destination, ItemStatus, StatusBadge, Timeline } from "@/features/orders/view";
import { requirePermission } from "@/lib/auth";
import { row } from "@/lib/db";
import { DELIVERY_REASON } from "@/lib/delivery";
import { cedis, moment, phoneLabel, whatsappLink } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const { db } = await requirePermission("orders.manage", `/admin/orders/${encodeURIComponent(id)}`);
  const order = await row<Order>(db, "orders", id);
  if (!order) notFound();

  const steps: FulfilmentStatus[] = order.method === "pickup" ? ["ready_for_pickup", "completed", "cancelled"] : ["ready_for_delivery", "out_for_delivery", "completed", "cancelled"];
  // Offer only what at least one item can actually do next. Nothing but cancelling happens before payment.
  const next = steps.filter((s) => (s === "cancelled" || order.payment_status !== "pending") && order.order_items.some((i) => canMove(order.method, i.fulfilment_status, s)));
  const waitingForStock = order.payment_status === "paid" && order.order_items.some((i) => i.fulfilment_status === "awaiting_availability");
  const card = "rounded-card border bg-surface p-4";
  const box = "rounded-control border border-input bg-surface px-3 py-2 text-base";

  return (
    <div className="space-y-5">
      <PageHeader title={order.reference} description={`Placed ${moment(order.created_at)}`} back={{ href: "/admin/orders", label: "All orders" }}>
        <StatusBadge status={order.fulfilment_status} />
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-3">
      <div className="min-w-0 space-y-5 xl:col-span-2">
      <section className={card}>
        <h2 className="mb-3 font-bold">Items</h2>
        <ActionForm action={updateItems.bind(null, order.id)}>
          {order.order_items.map((i) => (
            <label key={i.id} className="flex items-start gap-3">
              <input type="checkbox" name="item" value={i.id} disabled={["completed", "cancelled"].includes(i.fulfilment_status)} className="mt-1 size-5 accent-primary" />
              <ItemPicture url={i.image_url} />
              <span className="flex-1">{i.quantity} × {i.product_name} <span className="text-sm text-muted-foreground">{i.sku}</span><ItemStatus item={i} /></span>
              <span>{cedis(i.unit_price_minor * i.quantity)}</span>
            </label>
          ))}
          {waitingForStock && (
            <p className="rounded-control bg-tangerine/20 p-3 text-sm">
              Items awaiting availability move on once their stock arrives. Record it under <Link href="/admin/preorders" className="font-semibold underline">Pre-orders</Link>.
            </p>
          )}
          <input name="message" maxLength={500} placeholder="Message to the customer (optional)" aria-label="Message to the customer" className={box} />
          <div className="flex flex-wrap gap-2">
            {next.map((s) => <Button key={s} name="status" value={s} variant={s === "cancelled" ? "outline" : "default"}>{s === "cancelled" ? "Cancel items" : `Mark ${FULFILMENT_LABEL[s].toLowerCase()}`}</Button>)}
          </div>
        </ActionForm>
      </section>

      <section className={card}>
        <h2 className="mb-2 font-bold">Payment: {paymentLabel(order)}</h2>
        <p>Total {cedis(order.total_minor)}{order.method === "delivery" && order.delivery_fee_minor === null && " (items only)"}</p>
        {order.method === "delivery" && (
          <p className="mt-1 text-sm">
            Delivery: {order.delivery_fee_minor !== null ? `${cedis(order.delivery_fee_minor)}, included in the total` : order.agreed_fee_minor != null ? `${cedis(order.agreed_fee_minor)} agreed, to be collected separately` : "to be agreed"}.
            {order.delivery_quote && ` ${DELIVERY_REASON[order.delivery_quote.reason]}`}
            {order.delivery_fee_minor === null && !!order.delivery_quote?.minimum && ` At least ${cedis(order.delivery_quote.minimum)}.`}
          </p>
        )}
        {order.method === "delivery" && order.delivery_fee_minor === null && (
          <ActionForm action={recordAgreedFee.bind(null, order.id)} className="mt-2 flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-sm font-semibold">Agreed delivery fee in cedis<input name="amount" type="number" min="0" step="0.01" required defaultValue={order.agreed_fee_minor != null ? order.agreed_fee_minor / 100 : undefined} className={box} /></label>
            <Button variant="outline">Record fee</Button>
          </ActionForm>
        )}
        <ul className="mt-2 text-sm text-muted-foreground">{order.payments.map((p) => <li key={p.reference}>{p.reference}: {p.status}{p.channel && `, ${p.channel.replace("_", " ")}`}, {moment(p.created_at)}</li>)}</ul>
        {!!order.refunded_minor && <p className="mt-1 text-sm">Refunded: {cedis(order.refunded_minor)}</p>}
        {order.payment_status === "paid" && (
          <details className="mt-2">
            <summary className="flex h-11 cursor-pointer items-center text-sm font-semibold">Record a refund</summary>
            <p className="mb-2 text-sm text-muted-foreground">Send the money back in Paystack first. This only records it here.</p>
            <ActionForm action={recordRefund.bind(null, order.id)} className="flex flex-wrap items-end gap-2">
              <label className="grid gap-1 text-sm font-semibold">Amount refunded in cedis<input name="amount" type="number" min="0.01" step="0.01" required className={box} /></label>
              <Button variant="outline">Record refund</Button>
            </ActionForm>
          </details>
        )}
      </section>
      </div>
      <div className="min-w-0 space-y-5">
      <section className={card}>
        <h2 className="mb-1 font-bold">{order.contact_name}</h2>
        <p className="text-sm">{order.contact_email}</p>
        <p className="text-sm">Phone: <a className="underline" href={`tel:${order.contact_phone}`}>{phoneLabel(order.contact_phone)}</a></p>
        {order.contact_whatsapp && <p className="text-sm">WhatsApp: <a className="underline" href={whatsappLink(order.contact_whatsapp)} target="_blank" rel="noreferrer">{phoneLabel(order.contact_whatsapp)}</a></p>}
        {order.contact_alt_phone && <p className="text-sm">Alternative: <a className="underline" href={`tel:${order.contact_alt_phone}`}>{phoneLabel(order.contact_alt_phone)}</a></p>}
        <h3 className="mt-3 text-sm font-bold">{order.method === "delivery" ? "Deliver to" : "Pickup from"}</h3>
        <Destination order={order} />
      </section>

      <section className={card}>
        <h2 className="mb-2 font-bold">Staff notes</h2>
        <ul className="mb-3 space-y-2 text-sm">{order.order_notes.map((n) => <li key={n.id}>{n.body}<span className="block text-xs text-muted-foreground">{moment(n.created_at)}</span></li>)}</ul>
        <ActionForm action={addNote.bind(null, order.id)}>
          <textarea name="body" rows={2} maxLength={2000} required aria-label="New note" placeholder="Only staff can see notes" className={box} />
          <Button variant="outline">Add note</Button>
        </ActionForm>
      </section>

      <section className={card}><h2 className="mb-3 font-bold">History</h2><Timeline entries={order.order_status_history} /></section>
      </div>
      </div>
    </div>
  );
}
