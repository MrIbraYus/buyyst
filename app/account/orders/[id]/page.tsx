import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PICKUP_FIELDS, PickupCard, type Pickup } from "@/components/storefront/pickup-card";
import { DataTable, PageTitle } from "@/components/ui/data";
import { getBusiness } from "@/features/business/settings";
import { requireUser } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";
import { formatMoney } from "@/lib/utilities/money";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser(`/account/orders/${id}`);
  const { data: order } = await supabase.from("orders").select("*,order_items(*),order_status_history(*),payments(status,reference)").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!order) notFound();
  const business = await getBusiness();
  const place = order.fulfilment_method === "pickup" && order.pickup_location_id
    ? (await supabase.from("pickup_locations").select(PICKUP_FIELDS).eq("id", order.pickup_location_id).maybeSingle()).data as unknown as Pickup | null : null;
  type Item = { id: string; title: string; variant_label: string; quantity: number; unit_price_minor: number; is_preorder: boolean; preorder_stage?: string | null };
  type Event = { id: number; status: string; customer_message: string | null; created_at: string };
  return (
    <>
      <PageTitle title={`Order ${order.reference}`} />
      <p>{humanise(order.status)} · placed {formatDate(order.created_at, true)} · {humanise(order.fulfilment_method)} · {(order.payments as { status: string }[] | null)?.some((x) => x.status === "succeeded") ? "Paid" : "Not paid"}</p>
      <DataTable empty="No items" columns={["Item", "Quantity", "Amount"]}
        rows={(order.order_items as Item[]).map((i) => ({ key: i.id, cells: [`${i.title} ${i.variant_label}${i.is_preorder ? ` (preorder${i.preorder_stage ? `: ${humanise(i.preorder_stage).toLowerCase()}` : ""})` : ""}`, i.quantity, formatMoney(i.unit_price_minor * i.quantity)] }))} />
      <dl className="grid max-w-xs grid-cols-2 gap-1 text-sm">
        <dt>Subtotal</dt><dd className="text-right">{formatMoney(order.subtotal_minor)}</dd>
        <dt>Discount</dt><dd className="text-right">{formatMoney(order.discount_minor)}</dd>
        <dt>Delivery</dt><dd className="text-right">{formatMoney(order.delivery_minor)}</dd>
        <dt className="font-bold">Total</dt><dd className="text-right font-bold">{formatMoney(order.total_minor)}</dd>
      </dl>
      {place && <div className="grid max-w-xl gap-2"><h2 className="text-lg font-bold">Collect from</h2><PickupCard place={place} /><p className="text-sm">Please wait until we confirm your order is ready before visiting.</p></div>}
      {business.whatsapp && (
        <a href={`https://wa.me/${business.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Buyyst, I have a question about order ${order.reference}.`)}`}
          target="_blank" rel="noreferrer noopener" className="flex min-h-11 w-fit items-center rounded-control border px-4 text-sm font-semibold">Ask about this order on WhatsApp</a>
      )}
      <h2 className="text-lg font-bold">History</h2>
      <ol className="grid gap-2 border-l-2 pl-4 text-sm">
        {(order.order_status_history as Event[]).sort((a, b) => a.id - b.id).map((e) => <li key={e.id}><strong>{humanise(e.status)}</strong> · {formatDate(e.created_at, true)}<br />{e.customer_message}</li>)}
      </ol>
    </>
  );
}
