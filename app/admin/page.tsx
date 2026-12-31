import { PageTitle } from "@/components/ui/data";
import { dateRange } from "@/features/admin/parse";
import { requirePermission } from "@/lib/security/guard";
import { formatMoney } from "@/lib/utilities/money";

const RANGES = [["today", "Today"], ["yesterday", "Yesterday"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["month", "This month"], ["custom", "Custom"]];

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  const { supabase } = await requirePermission("admin.access", "/admin");
  const query = await searchParams;
  const range = query.range ?? "7d";
  const [from, to] = dateRange(range, new Date(), query.from, query.to);
  const count = async (table: string) => {
    const { count: n, error } = await supabase.from(table).select("*", { count: "exact", head: true });
    return error ? "—" : String(n ?? 0);
  };
  const [orders, products, customers] = await Promise.all([
    supabase.from("orders").select("status,total_minor").gte("created_at", from).lt("created_at", to).limit(10_000),
    count("products"), count("profiles"),
  ]);
  const list = orders.data ?? [];
  const paid = list.filter((o) => !["awaiting_payment", "cancelled", "refunded"].includes(o.status));
  const by = (status: string) => String(list.filter((o) => o.status === status).length);
  const stats: [string, string][] = [
    ["Sales", orders.error ? "—" : formatMoney(paid.reduce((s, o) => s + o.total_minor, 0))], ["Orders", orders.error ? "—" : String(list.length)],
    ["Awaiting payment", by("awaiting_payment")], ["Processing", by("processing")], ["Completed", by("completed")], ["Cancelled", by("cancelled")],
    ["Products (all time)", products], ["Customers (all time)", customers],
  ];
  return (
    <>
      <PageTitle title="Overview" />
      <form className="flex flex-wrap items-end gap-2 text-sm">
        <select name="range" defaultValue={range} aria-label="Date range" className="min-h-11 rounded-control border bg-surface px-3">
          {RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <label className="grid">From<input type="date" name="from" defaultValue={query.from} className="min-h-11 rounded-control border bg-surface px-2" /></label>
        <label className="grid">To<input type="date" name="to" defaultValue={query.to} className="min-h-11 rounded-control border bg-surface px-2" /></label>
        <button className="min-h-11 rounded-control border bg-surface px-4 font-semibold">Apply</button>
      </form>
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([label, value], i) => (
          <div key={label} className={`rounded-card border p-4 ${i === 0 ? "bg-forest text-lace" : "bg-surface"}`}><dt className="text-sm">{label}</dt><dd className="text-2xl font-bold">{value}</dd></div>
        ))}
      </dl>
    </>
  );
}
