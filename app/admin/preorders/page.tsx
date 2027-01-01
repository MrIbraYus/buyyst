import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { receiveStock, setPreorderDate } from "@/features/admin/actions";
import { PageHeader, Pager } from "@/features/admin/list";
import { paginate } from "@/features/admin/queries";
import { outstandingPreorders } from "@/features/orders/service";
import { requirePermission } from "@/lib/auth";

export const metadata: Metadata = { title: "Pre-orders" };

export default async function Preorders({ searchParams }: PageProps<"/admin/preorders">) {
  const params = await searchParams;
  const { db } = await requirePermission("preorders.manage", "/admin/preorders");
  const result = paginate(await outstandingPreorders(db), params.page);
  const box = "h-11 rounded-control border border-input bg-surface px-3 text-base";

  return (
    <>
      <PageHeader title="Pre-orders" description="Paid orders waiting for stock to arrive." />
      {!result.total && <EmptyState title="Nothing outstanding" />}
      <ul className="space-y-4">
        {result.items.map((r) => (
          <li key={r.variant_id} className="rounded-card border bg-surface p-4">
            <h2 className="font-bold">{r.product_name} <span className="text-sm font-normal text-muted-foreground">{r.sku}</span></h2>
            <p className="mb-3 text-sm">{r.waiting} needed for {r.orders} {r.orders === 1 ? "order" : "orders"}</p>
            <ul className="mb-3 text-sm">
              {r.customers.map((c, i) => (
                <li key={i}><Link href={`/admin/orders/${c.order_id}`} className="inline-block py-1 underline">{c.name}, {c.reference}</Link>: {c.quantity} ordered{c.allocated > 0 && `, ${c.allocated} set aside`}</li>
              ))}
            </ul>
            <ActionForm action={receiveStock.bind(null, r.variant_id)} className="flex flex-wrap items-end gap-2">
              <label className="grid gap-1 text-sm font-semibold">Quantity received<input name="quantity" type="number" min={1} required className={box} /></label>
              <Button>Record and allocate</Button>
            </ActionForm>
            <div className="mt-4 border-t pt-3">
              <ActionForm action={setPreorderDate.bind(null, r.product_id)} className="flex flex-wrap items-end gap-2">
                <label className="grid gap-1 text-sm font-semibold">Expected from<input name="from" type="date" required defaultValue={r.ready_from ?? ""} className={box} /></label>
                <label className="grid gap-1 text-sm font-semibold">to<input name="to" type="date" defaultValue={r.ready_to ?? ""} className={box} /></label>
                <Button variant="outline">Update date and tell customers</Button>
              </ActionForm>
            </div>
          </li>
        ))}
      </ul>
      <Pager base="/admin/preorders" params={params} {...result} />
    </>
  );
}
