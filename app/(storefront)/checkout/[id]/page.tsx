import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClearBought } from "@/features/checkout/clear-bought";
import { PayAgain } from "@/features/checkout/form";
import { ItemPicture } from "@/features/orders/item-picture";
import { customerOrder } from "@/features/orders/queries";
import { requireUser } from "@/lib/auth";
import { cedis } from "@/lib/format";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function Order({ params, searchParams }: PageProps<"/checkout/[id]">) {
  const { id } = await params;
  const { notice } = await searchParams;
  const { db, user } = await requireUser(`/checkout/${encodeURIComponent(id)}`);
  const order = await customerOrder(db, user.id, id);
  if (!order) notFound();
  const paid = order.payment_status === "paid";
  const Icon = paid ? CircleCheck : Clock;

  return (
    <div className="mx-auto max-w-2xl px-4 pt-10">
      <div className="text-center">
        <span className={`mx-auto grid size-24 animate-pop place-items-center rounded-full ${paid ? "bg-lime/25" : "bg-tangerine/20"}`}>
          <span className={`grid size-16 place-items-center rounded-full text-forest ${paid ? "bg-lime" : "bg-tangerine"}`}><Icon aria-hidden className="size-9" /></span>
        </span>
        <h1 className="mt-4 text-2xl font-bold text-heading">{paid ? "Order confirmed" : order.payment_status === "failed" ? "Payment did not go through" : "Waiting for payment"}</h1>
        <p className="mt-2 text-muted-foreground">Order {order.reference}</p>
        <p className="mt-2">
          {paid ? "We have your payment. Our staff will call you to arrange delivery or collection."
            : notice === "unstarted" ? "Your order is saved, but we could not reach Paystack. Nothing was charged."
            : "If you have just paid, this can take a minute. Refresh before paying again."}
        </p>
      </div>
      <ul className="mt-6 space-y-2 rounded-card border bg-surface p-5 text-sm">
        {order.order_items.map((i) => (
          <li key={i.id} className="flex items-center gap-3"><ItemPicture url={i.image_url} /><span className="min-w-0 flex-1">{i.quantity} × {i.product_name}{i.is_preorder && " (pre-order)"}</span><span className="shrink-0">{cedis(i.unit_price_minor * i.quantity)}</span></li>
        ))}
        <li className="flex justify-between border-t pt-3"><span>{order.method === "pickup" ? "Pickup" : "Delivery"}</span><span>{order.delivery_fee_minor !== null ? cedis(order.delivery_fee_minor) : order.agreed_fee_minor != null ? `${cedis(order.agreed_fee_minor)}, paid separately` : "To be agreed, paid separately"}</span></li>
        <li className="flex justify-between font-display text-base font-bold"><span>{order.method === "delivery" && order.delivery_fee_minor === null ? "Total for items" : "Total"}</span><span>{cedis(order.total_minor)}</span></li>
      </ul>
      <div className="mt-5 space-y-3">
        {paid && <ClearBought variantIds={order.order_items.map((i) => i.variant_id)} />}
        {!paid && order.fulfilment_status !== "cancelled" && ["pending", "failed"].includes(order.payment_status) && <PayAgain orderId={order.id} />}
        {paid && <Button asChild size="lg" className="w-full"><Link href={`/account/orders/${order.id}`}>Follow your order</Link></Button>}
        <Button asChild variant="outline" size="lg" className="w-full"><Link href="/shop">Continue shopping</Link></Button>
      </div>
    </div>
  );
}
