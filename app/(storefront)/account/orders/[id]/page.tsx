import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ItemPicture } from "@/features/orders/item-picture";
import { customerOrder } from "@/features/orders/queries";
import { paymentLabel } from "@/features/orders/status";
import { Destination, ItemStatus, StatusBadge, Timeline } from "@/features/orders/view";
import { requireUser } from "@/lib/auth";
import { cedis, moment } from "@/lib/format";
import { CreditCard, MapPin, Package, Truck } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Order details", robots: { index: false } };

export default async function Order({ params }: PageProps<"/account/orders/[id]">) {
  const { id } = await params;
  const { db, user } = await requireUser(`/account/orders/${encodeURIComponent(id)}`);
  const order = await customerOrder(db, user.id, id);
  if (!order) notFound();
  const paid = order.payments.find((p) => p.verified_at);
  const card = "rounded-card border bg-surface p-4";

  return (
    <div className="space-y-5">
      <PageHeader icon={Package} title={order.reference} text={`${order.order_items.length} ${order.order_items.length === 1 ? "item" : "items"} · ${cedis(order.total_minor)}`} className="mb-0">
        <StatusBadge status={order.fulfilment_status} />
      </PageHeader>
      <ul className={`${card} space-y-4`}>
        {order.order_items.map((i) => (
          <li key={i.id} className="flex gap-3">
            <ItemPicture url={i.image_url} size="lg" />
            <span className="min-w-0 flex-1">{i.quantity} × {i.product_name}<span className="block text-sm text-muted-foreground">{Object.values(i.variant_options).join(" · ")}</span><ItemStatus item={i} /></span>
            <span className="shrink-0">{cedis(i.unit_price_minor * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <section className={card}>
        <h2 className="mb-2 flex items-center gap-2 font-bold"><CreditCard aria-hidden className="size-5 text-heading" />Payment</h2>
        <p>{paymentLabel(order)}{paid?.verified_at && ` on ${moment(paid.verified_at)}`}{paid?.channel && ` by ${paid.channel.replace("_", " ")}`}</p>
        <dl className="mt-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{cedis(order.subtotal_minor)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.method === "pickup" ? "Pickup" : order.delivery_fee_minor !== null ? cedis(order.delivery_fee_minor) : order.agreed_fee_minor != null ? `${cedis(order.agreed_fee_minor)}, paid separately` : "To be agreed, paid separately"}</dd></div>
          <div className="flex justify-between text-base font-bold"><dt>{order.method === "delivery" && order.delivery_fee_minor === null ? "Total for items" : "Total"}</dt><dd>{cedis(order.total_minor)}</dd></div>
        </dl>
        {["pending", "failed"].includes(order.payment_status) && order.fulfilment_status !== "cancelled" && <Button asChild className="mt-3 w-full"><Link href={`/checkout/${order.id}`}>Pay now</Link></Button>}
      </section>
      <section className={card}><h2 className="mb-2 flex items-center gap-2 font-bold"><MapPin aria-hidden className="size-5 text-heading" />{order.method === "delivery" ? "Delivery to" : "Pickup from"}</h2><Destination order={order} /></section>
      <section className={card}><h2 className="mb-3 flex items-center gap-2 font-bold"><Truck aria-hidden className="size-5 text-heading" />Progress</h2><Timeline entries={order.order_status_history} /></section>
    </div>
  );
}
