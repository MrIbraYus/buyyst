import type { Metadata } from "next";
import Link from "next/link";
import { History, SlidersHorizontal } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { adjustStock } from "@/features/admin/actions";
import { card, control, Filters, PageHeader, Pager, Panel } from "@/features/admin/list";
import { free, listAllProducts, paginate, stockState } from "@/features/admin/queries";
import { outstandingPreorders } from "@/features/orders/service";
import { requirePermission } from "@/lib/auth";
import { rows } from "@/lib/db";
import { moment } from "@/lib/format";
import type { Movement } from "@/lib/types";

export const metadata: Metadata = { title: "Inventory" };

export default async function Inventory({ searchParams }: PageProps<"/admin/inventory">) {
  const params = await searchParams;
  const { db } = await requirePermission("inventory.manage", "/admin/inventory");
  const chosen = typeof params.variant === "string" ? params.variant : "";
  const q = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
  const [products, waiting, movements] = await Promise.all([
    listAllProducts(db), outstandingPreorders(db),
    rows<Movement>(chosen ? db.collection("inventory_movements").where("variant_id", "==", chosen) : db.collection("inventory_movements").orderBy("created_at", "desc").limit(100)),
  ]);
  const demand = new Map(waiting.map((w) => [w.variant_id, w.waiting]));
  const variants = products.filter((p) => p.status !== "archived")
    .flatMap((p) => p.product_variants.map((v) => ({ ...v, name: [p.name, Object.values(v.options).join(" · ")].filter(Boolean).join(", "), preorder: p.availability === "preorder" })))
    .filter((v) => (!q || `${v.name} ${v.sku}`.toLowerCase().includes(q))
      && (params.stock !== "low" || (!v.preorder && stockState(v) === "low"))
      && (params.stock !== "out" || (!v.preorder && stockState(v) === "out")))
    .sort((a, b) => a.name.localeCompare(b.name));
  const result = paginate(variants, params.page);
  movements.sort((a, b) => b.created_at.localeCompare(a.created_at));
  const moves = paginate(movements, params.moves);

  return (
    <>
      <PageHeader title="Inventory" description="Stock on hand, reserved and pre-ordered for every item." />
      <Filters params={params} search="Name or stock code" selects={[{ name: "stock", label: "Any stock level", options: [["low", "Low stock"], ["out", "Out of stock"]] }]} />
      {!result.items.length && <EmptyState title="Nothing to show" />}
      <ul className="grid gap-3 xl:grid-cols-2">
        {result.items.map((v) => (
          <li key={v.id} className={card}>
            <p className="font-semibold">{v.name} <span className="text-sm font-normal text-muted-foreground">{v.sku}</span></p>
            <dl className="mt-1 grid grid-cols-4 gap-2 text-sm">
              {[["In stock", v.stock_on_hand], ["Reserved", v.stock_reserved], ["Free", free(v)], ["Pre-ordered", demand.get(v.id) ?? 0]].map(([label, n]) => (
                <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="font-bold">{n}</dd></div>
              ))}
            </dl>
            <details className="mt-2">
              <summary className="flex h-11 cursor-pointer items-center gap-2 text-sm font-semibold"><SlidersHorizontal aria-hidden className="size-4" />Change stock</summary>
              <ActionForm action={adjustStock.bind(null, v.id)} className="flex flex-wrap items-end gap-2">
                <label className="grid gap-1 text-sm font-semibold">Add or remove<input name="delta" type="number" required placeholder="5 or -2" className={`${control} w-28`} /></label>
                <label className="grid flex-1 gap-1 text-sm font-semibold">Reason<input name="reason" required minLength={3} maxLength={200} className={control} /></label>
                <Button>Save</Button>
              </ActionForm>
              <Link href={`/admin/inventory?variant=${v.id}#history`} className="inline-flex items-center gap-2 py-2 text-sm underline"><History aria-hidden className="size-4" />History of this item</Link>
            </details>
          </li>
        ))}
      </ul>
      <Pager base="/admin/inventory" params={params} {...result} />
      <div id="history" className="mt-8">
        <Panel title={chosen ? "History of one item" : "Latest stock movements"} action={chosen && <Link href="/admin/inventory" className="py-2 text-sm font-semibold underline">Show all</Link>}>
          {!moves.total ? <p className="px-4 py-12 text-center text-sm text-muted-foreground">No movements yet.</p> : (
            <ul className="divide-y text-sm">
              {moves.items.map((m) => (
                <li key={m.id} className="flex justify-between gap-3 px-4 py-3">
                  <span className="min-w-0">{m.label}<span className="block text-muted-foreground">{[m.reason, m.reference, moment(m.created_at)].filter(Boolean).join(" · ")}</span></span>
                  <span className="font-bold">{m.delta > 0 ? `+${m.delta}` : m.delta}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Pager base="/admin/inventory" params={params} name="moves" {...moves} />
      </div>
    </>
  );
}
