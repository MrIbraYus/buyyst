import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { arrivalStatus, STAGES } from "@/features/account/preorder";
import { Arrivals } from "@/features/admin/arrivals";
import { changeStage } from "@/features/admin/order-actions";
import { requirePermission } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";
import { formatMoney } from "@/lib/utilities/money";

const control = "min-h-11 rounded-control border bg-surface px-3 text-base font-normal";

export default async function AdminPreorderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requirePermission("orders.manage", `/admin/preorders/${id}`);
  const { data } = await supabase.from("order_items").select("*,orders(id,reference,contact_name,contact_phone,fulfilment_method,created_at)").eq("id", id).eq("is_preorder", true).maybeSingle();
  if (!data) notFound();
  const history = await supabase.from("preorder_date_history").select("id,previous_from,new_from,reason,created_at").eq("order_item_id", id).order("id");
  const order = data.orders as { id: string; reference: string; contact_name: string; contact_phone: string; fulfilment_method: string; created_at: string };
  return (
    <>
      <PageTitle title={`${data.title} ${data.variant_label}`} />
      <p>{data.allocated_quantity} of {data.quantity} set aside · {data.preorder_stage ? humanise(data.preorder_stage) : "Not paid yet"} · paid {formatMoney(data.unit_price_minor * data.quantity)}</p>
      <p>{arrivalStatus(data.preorder_stage, data.expected_arrival_from, data.expected_arrival_to, new Date().toISOString().slice(0, 10))}{data.expected_arrival_from && ` · expected ${formatDate(data.expected_arrival_from)}`}</p>
      <p>
        <Link className="underline" href={`/admin/orders/${order.id}`}>{order.reference}</Link> · {formatDate(order.created_at)} · {humanise(order.fulfilment_method)}<br />
        {order.contact_name} · <a className="underline" href={`tel:${order.contact_phone}`}>{order.contact_phone}</a> ·{" "}
        <a className="underline" target="_blank" rel="noreferrer noopener" href={`https://wa.me/${order.contact_phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${order.contact_name}, this is Buyyst about order ${order.reference}.`)}`}>WhatsApp</a>
      </p>
      {data.preorder_stage && (
        <ActionForm action={changeStage} submit="Update and notify" className="grid max-w-xl gap-3">
          <input type="hidden" name="item" value={id} />
          <label className="grid gap-1 text-sm font-semibold">Stage
            <select name="stage" defaultValue={data.preorder_stage} className={control}>{STAGES.map((s) => <option key={s} value={s}>{humanise(s)}</option>)}</select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">Message to the customer (optional)<input name="message" maxLength={300} className={control} /></label>
        </ActionForm>
      )}
      {data.variant_id && <Arrivals variantIds={[data.variant_id]} />}
      {!!history.data?.length && (
        <div className="grid gap-1 text-sm">
          <h2 className="text-lg font-bold">Date changes</h2>
          {history.data.map((h) => <p key={h.id}>{formatDate(h.created_at)}: {h.previous_from ? formatDate(h.previous_from) : "no date"} → {formatDate(h.new_from)}. {h.reason}</p>)}
        </div>
      )}
    </>
  );
}
