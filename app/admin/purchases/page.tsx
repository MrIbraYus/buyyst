import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";
import { Filters, PageHeader, Pager, Panel, table } from "@/features/admin/list";
import { listAllOrders, listAllProducts, paginate, purchases } from "@/features/admin/queries";
import { paymentLabel } from "@/features/orders/status";
import { StatusBadge } from "@/features/orders/view";
import { requirePermission } from "@/lib/auth";
import { cedis, day, phoneLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Purchases" };

export default async function Purchases({ searchParams }: PageProps<"/admin/purchases">) {
  const params = await searchParams;
  const { db } = await requirePermission("orders.manage", "/admin/purchases");
  const [orders, products] = await Promise.all([listAllOrders(db), listAllProducts(db)]);
  const result = paginate(purchases(orders, params), params.page);

  return (
    <>
      <PageHeader title="Purchases" description="What has been paid for, and who bought it." />
      <Filters params={params} search="Product, customer, phone or order number" selects={[
        { name: "product", label: "Any product", options: products.map((p): [string, string] => [p.id, p.name]).sort((a, b) => a[1].localeCompare(b[1])) },
      ]} />
      {!result.items.length ? <EmptyState title="No purchases found" /> : (
        <Panel>
          <div className="overflow-x-auto">
            <table className={table}>
              <thead><tr><th>Product</th><th>Bought by</th><th className="max-md:hidden">Order</th><th className="max-lg:hidden">Status</th><th className="text-right">Paid</th></tr></thead>
              <tbody>
                {result.items.map(({ order, item }) => (
                  <tr key={`${order.id}-${item.id}`}>
                    <td className="break-words">
                      <span className="font-bold">{item.quantity} × {item.product_name}</span>
                      <span className="block text-muted-foreground">{Object.values(item.variant_options).join(" · ")}</span>
                      <Link href={`/admin/orders/${order.id}`} className="inline-block py-1 underline md:hidden">View order</Link>
                    </td>
                    <td>{order.contact_name}<a href={`tel:${order.contact_phone}`} className="block py-1 break-all underline">{phoneLabel(order.contact_phone)}</a></td>
                    <td className="whitespace-nowrap max-md:hidden"><Link href={`/admin/orders/${order.id}`} className="font-semibold underline">{order.reference}</Link><span className="block text-muted-foreground">{day(order.created_at)}</span></td>
                    <td className="max-lg:hidden"><StatusBadge status={item.fulfilment_status} /></td>
                    <td className="text-right font-semibold">{cedis(item.unit_price_minor * item.quantity)}{order.payment_status !== "paid" && <span className="block font-normal text-muted-foreground">{paymentLabel(order)}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      <Pager base="/admin/purchases" params={params} {...result} />
    </>
  );
}
