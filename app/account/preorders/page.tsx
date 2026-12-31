import type { Metadata } from "next";
import Link from "next/link";
import { LiveRefresh } from "@/components/support/live-refresh";
import { EmptyState } from "@/components/storefront/empty-state";
import { PageTitle } from "@/components/ui/data";
import { arrivalStatus, STAGES } from "@/features/account/preorder";
import { requireUser } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";
import { formatMoney } from "@/lib/utilities/money";

export const metadata: Metadata = { title: "Preorders", robots: { index: false } };

export default async function PreordersPage() {
  const { supabase, user } = await requireUser("/account/preorders");
  const { data, error } = await supabase.from("order_items")
    .select("id,title,variant_label,quantity,unit_price_minor,preorder_stage,allocated_quantity,expected_arrival_from,expected_arrival_to,preorder_status_history(id,customer_message),preorder_date_history(id,reason),orders!inner(id,reference,user_id,created_at,fulfilment_method,status)")
    .eq("is_preorder", true).eq("orders.user_id", user.id).not("preorder_stage", "is", null);
  type Item = { id: string; title: string; variant_label: string; quantity: number; unit_price_minor: number; preorder_stage: string | null; allocated_quantity: number; preorder_status_history?: { id: number; customer_message: string | null }[]; preorder_date_history?: { id: number; reason: string }[]; expected_arrival_from: string | null; expected_arrival_to: string | null; orders: { id: string; reference: string; created_at: string; fulfilment_method: string } };
  const items = (data ?? []) as unknown as Item[];
  const latest = (rows: { id: number; text: string | null }[]) => rows.sort((a, b) => b.id - a.id).find((r) => r.text)?.text;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <PageTitle title="Your preorders" />
      <LiveRefresh seconds={30} />
      {error ? <EmptyState title="Preorders could not be loaded" /> : !items.length ? <EmptyState title="No paid preorders yet">They appear here automatically after payment.</EmptyState> : (
        <ul className="grid gap-4">
          {items.map((i) => (
            <li key={i.id} className="grid gap-2 rounded-card border bg-surface p-4 text-sm">
              <h2 className="text-base font-bold">{i.title} {i.variant_label}</h2>
              <p>{i.quantity} × {formatMoney(i.unit_price_minor)} · <Link className="underline" href={`/account/orders/${i.orders.id}`}>{i.orders.reference}</Link> · bought {formatDate(i.orders.created_at)} · {humanise(i.orders.fulfilment_method)}</p>
              <p className="w-fit rounded-full bg-tangerine px-3 py-1 font-semibold text-forest">{arrivalStatus(i.preorder_stage, i.expected_arrival_from, i.expected_arrival_to, today)}</p>
              {i.expected_arrival_from && i.allocated_quantity < i.quantity && <p>Expected {formatDate(i.expected_arrival_from)}{i.expected_arrival_to && ` to ${formatDate(i.expected_arrival_to)}`}</p>}
              {i.allocated_quantity > 0 && i.allocated_quantity < i.quantity && <p>{i.allocated_quantity} of {i.quantity} units have arrived for you.</p>}
              {latest((i.preorder_status_history ?? []).map((h) => ({ id: h.id, text: h.customer_message }))) && <p>Latest update: {latest((i.preorder_status_history ?? []).map((h) => ({ id: h.id, text: h.customer_message })))}</p>}
              {latest((i.preorder_date_history ?? []).map((h) => ({ id: h.id, text: h.reason }))) && <p>Date change: {latest((i.preorder_date_history ?? []).map((h) => ({ id: h.id, text: h.reason })))}</p>}
              <ol className="grid gap-1 sm:grid-cols-3">
                {STAGES.map((s, n) => {
                  const done = n <= STAGES.indexOf(i.preorder_stage as (typeof STAGES)[number]);
                  return <li key={s} className={done ? "font-semibold" : "text-muted-foreground"}>{done ? "●" : "○"} {humanise(s)}</li>;
                })}
              </ol>
              <Link href="/account/support" className="font-semibold underline">Ask about this preorder</Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
