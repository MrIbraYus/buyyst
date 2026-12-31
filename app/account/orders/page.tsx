import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, PageTitle } from "@/components/ui/data";
import { requireUser } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";
import { formatMoney } from "@/lib/utilities/money";

export const metadata: Metadata = { title: "Orders", robots: { index: false } };

const FILTERS = ["awaiting_payment", "processing", "ready_for_delivery", "ready_for_pickup", "shipped", "completed", "cancelled", "refunded"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { supabase, user } = await requireUser("/account/orders");
  const status = (await searchParams).status;
  let query = supabase.from("orders").select("id,reference,status,total_minor,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100);
  if (status && FILTERS.includes(status)) query = query.eq("status", status);
  const { data, error } = await query;
  return (
    <>
      <PageTitle title="Your orders" />
      <nav aria-label="Filter orders" className="flex flex-wrap gap-2 text-sm">
        <Link href="/account/orders" className="rounded-full border px-3 py-1">All</Link>
        {FILTERS.map((f) => <Link key={f} href={`/account/orders?status=${f}`} aria-current={f === status || undefined} className="rounded-full border px-3 py-1 aria-current:bg-accent aria-current:text-accent-foreground">{humanise(f)}</Link>)}
      </nav>
      <DataTable empty="No orders here" failed={Boolean(error)} columns={["Order", "Date", "Status", "Total"]}
        rows={(data ?? []).map((o) => ({ key: o.id, href: `/account/orders/${o.id}`, cells: [o.reference, formatDate(o.created_at), humanise(o.status), formatMoney(o.total_minor)] }))} />
    </>
  );
}
