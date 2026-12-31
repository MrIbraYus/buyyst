import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable, PageTitle } from "@/components/ui/data";
import { changeOrderStatus } from "@/features/admin/order-actions";
import { requirePermission } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";
import { formatMoney } from "@/lib/utilities/money";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requirePermission("orders.manage", `/admin/orders/${id}`);
  const { data: order } = await supabase.from("orders").select("*,order_items(*),order_notes(id,body),payments(reference,status,amount_minor)").eq("id", id).maybeSingle();
  if (!order) notFound();
  type Item = { id: string; title: string; variant_label: string; quantity: number; unit_price_minor: number; is_preorder: boolean; allocated_quantity: number };
  type Payment = { reference: string; status: string; amount_minor: number };
  const next = order.status === "awaiting_payment" ? ["cancelled"]
    : ["completed", "cancelled", "refunded"].includes(order.status) ? []
    : ["processing", order.fulfilment_method === "pickup" ? "ready_for_pickup" : "ready_for_delivery", "shipped", "completed"];
  const notes = (order.order_notes ?? []) as { id: string; body: string }[];
  const address = order.address ? Object.entries(order.address as Record<string, string>).filter(([, v]) => v).map(([k, v]) => `${humanise(k)}: ${v}`).join(", ") : "Pickup";
  return (
    <>
      <PageTitle title={`Order ${order.reference}`} />
      <p>{humanise(order.status)} · {formatDate(order.created_at, true)} · {humanise(order.fulfilment_method)}</p>
      <p><strong>{order.contact_name}</strong> · <a className="underline" href={`tel:${order.contact_phone}`}>{order.contact_phone}</a> · {order.contact_email}<br />{address}</p>
      <DataTable empty="No items" columns={["Item", "Quantity", "Amount"]}
        rows={(order.order_items as Item[]).map((i) => ({ key: i.id, cells: [`${i.title} ${i.variant_label}${i.is_preorder ? ` (preorder, ${i.allocated_quantity} of ${i.quantity} arrived)` : ""}`, i.quantity, formatMoney(i.unit_price_minor * i.quantity)] }))} />
      <p className="font-bold">Total {formatMoney(order.total_minor)}</p>
      {notes.map((n) => <p key={n.id} role="note" className="rounded-control border border-danger p-3 text-sm font-semibold">{n.body}</p>)}
      {next.length > 0 && (
        <ActionForm action={changeOrderStatus} submit="Update and notify" className="grid max-w-xl gap-3">
          <input type="hidden" name="order" value={order.id} />
          <label className="grid gap-1 text-sm font-semibold">Move order to
            <select name="status" required defaultValue="" className="min-h-11 rounded-control border bg-surface px-3 text-base font-normal">
              <option value="">Choose…</option>{next.map((s) => <option key={s} value={s}>{humanise(s)}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">Message to the customer (optional)<input name="message" maxLength={300} className="min-h-11 rounded-control border bg-surface px-3 text-base font-normal" /></label>
        </ActionForm>
      )}
      <h2 className="text-lg font-bold">Payments</h2>
      <DataTable empty="No payment records visible to you" columns={["Reference", "Status", "Amount"]}
        rows={(order.payments as Payment[]).map((p) => ({ key: p.reference, cells: [p.reference, humanise(p.status), formatMoney(p.amount_minor)] }))} />
      <p className="text-sm text-muted-foreground">Payments are recorded only after Paystack confirms them. Staff cannot mark an order as paid.</p>
    </>
  );
}
