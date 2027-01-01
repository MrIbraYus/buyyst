import Link from "next/link";
import { notFound } from "next/navigation";
import { Banknote, Boxes, CircleCheck, Clock, CreditCard, MessageSquare, Package, PackageCheck, PackageX, ShoppingCart, Tag, TriangleAlert, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { card, PageHeader, Panel } from "@/features/admin/list";
import { OrderTable } from "@/features/admin/order-table";
import { dashboard } from "@/features/admin/queries";
import { FULFILMENT_LABEL } from "@/features/orders/status";
import { myPermissions, requireUser } from "@/lib/auth";
import { cedis, day } from "@/lib/format";

type Stat = [label: string, value: string | number, icon: LucideIcon, href?: string];

function StatCard({ stat: [label, value, Icon, href], big }: { stat: Stat; big?: boolean }) {
  const body = (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold text-muted-foreground">{label}</span>
        <span className={`grid shrink-0 place-items-center rounded-control bg-lime text-forest ${big ? "size-10" : "size-8"}`}><Icon aria-hidden className={big ? "size-5" : "size-4"} /></span>
      </span>
      <span className={`mt-2 block font-display font-bold break-words ${big ? "text-lg sm:text-2xl lg:text-3xl" : "text-xl"}`}>{value}</span>
    </>
  );
  const style = `${card} block h-full min-w-0`;
  return <li className="min-w-0">{href ? <Link href={href} className={`${style} transition-colors hover:border-primary`}>{body}</Link> : <div className={style}>{body}</div>}</li>;
}

function SalesChart({ sales }: { sales: { date: string; minor: number }[] }) {
  const top = Math.max(...sales.map((s) => s.minor));
  const label = (date: string) => day(date).replace(/ \d{4}$/, "");
  if (!top) return <p className="px-4 py-12 text-center text-sm text-muted-foreground">No payments in the last 14 days.</p>;
  return (
    <div className="p-4">
      <p className="text-xs text-muted-foreground">Highest day: {cedis(top)}</p>
      <div className="mt-2 flex h-44 items-end gap-0.5 border-b sm:gap-2">
        {sales.map((s) => (
          <div key={s.date} tabIndex={0} aria-label={`${label(s.date)}: ${cedis(s.minor)}`} className="group relative flex h-full flex-1 items-end justify-center">
            <div className="w-full max-w-8 rounded-t bg-primary group-hover:opacity-80" style={{ height: `${(s.minor / top) * 100}%`, minHeight: s.minor ? 4 : 0 }} />
            <span aria-hidden className="pointer-events-none absolute top-0 left-1/2 z-10 hidden -translate-x-1/2 rounded-control border bg-surface px-2 py-1 text-xs font-semibold whitespace-nowrap shadow group-hover:block group-focus:block group-first:left-0 group-first:translate-x-0 group-last:right-0 group-last:left-auto group-last:translate-x-0">{label(s.date)}: {cedis(s.minor)}</span>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>{label(sales[0].date)}</span><span>{label(sales[sales.length - 1].date)}</span></div>
    </div>
  );
}

/** Customers get "not found". */
export default async function Admin() {
  const { db } = await requireUser("/admin");
  const permissions = await myPermissions();
  if (permissions.length === 0) notFound();
  const s = await dashboard(db);
  const main: Stat[] = [
    ["Sales revenue", cedis(s.revenue), Banknote], ["Total orders", s.orders, ShoppingCart, "/admin/orders"],
    ["Paid orders", s.paid, CreditCard, "/admin/orders?payment=paid"], ["Products", s.products, Package, "/admin/products"],
  ];
  const more: Stat[] = [
    ["Ready for pickup or delivery", s.ready, PackageCheck], ["Completed orders", s.completed, CircleCheck, "/admin/orders?status=completed"],
    ["Pre-ordered units awaited", s.waiting, Clock, "/admin/preorders"], ["Unread support conversations", s.unread, MessageSquare],
    ["Available products", s.available, Boxes, "/admin/products?availability=available"], ["Pre-order products", s.preorder, Tag, "/admin/products?availability=preorder"],
    ["Low stock", s.lowStock, TriangleAlert, "/admin/products?stock=low"], ["Out of stock", s.outOfStock, PackageX, "/admin/products?stock=out"],
  ];
  const most = Math.max(1, ...s.statuses.map(([, n]) => n));
  return (
    <>
      <PageHeader title="Dashboard" description="How the shop is doing." />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{main.map((stat) => <StatCard key={stat[0]} stat={stat} big />)}</ul>
      <p className="mt-2 text-xs text-muted-foreground">Revenue counts payments Paystack has confirmed, less refunds recorded on orders.</p>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Payments received, last 14 days" className="xl:col-span-2"><SalesChart sales={s.sales} /></Panel>
        <Panel title="Orders by status">
          {!s.statuses.length ? <p className="px-4 py-12 text-center text-sm text-muted-foreground">No orders yet.</p> : (
            <ul className="space-y-3 p-4 text-sm">
              {s.statuses.map(([status, n]) => (
                <li key={status}>
                  <span className="flex justify-between gap-2"><span>{FULFILMENT_LABEL[status]}</span><span className="font-bold">{n}</span></span>
                  <span className="mt-1 block h-2 rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(n / most) * 100}%` }} /></span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{more.map((stat) => <StatCard key={stat[0]} stat={stat} />)}</ul>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Recent orders" className="xl:col-span-2" action={permissions.includes("orders.manage") && <Link href="/admin/orders" className="py-2 text-sm font-semibold underline">View all</Link>}>
          {s.recent.length ? <OrderTable orders={s.recent} /> : <p className="px-4 py-12 text-center text-sm text-muted-foreground">No orders yet.</p>}
        </Panel>
        <Panel title="Stock alerts">
          {!s.stockAlerts.length ? <p className="px-4 py-12 text-center text-sm text-muted-foreground">Nothing is running low.</p> : (
            <ul className="divide-y text-sm">
              {s.stockAlerts.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/50">
                    <span className="min-w-0 truncate font-semibold">{p.name}</span>
                    <Badge variant={p.state === "out" ? "preorder" : "info"}>{p.state === "out" ? "Out of stock" : `${p.free} left`}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
