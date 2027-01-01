import type { Metadata } from "next";
import { EmptyState } from "@/components/storefront/empty-state";
import { ExportLink, Filters, PageHeader, Pager, Panel } from "@/features/admin/list";
import { OrderTable } from "@/features/admin/order-table";
import { filterOrders, listAllOrders, paginate } from "@/features/admin/queries";
import { FULFILMENT_LABEL, PAYMENT_LABEL } from "@/features/orders/status";
import { requirePermission } from "@/lib/auth";

export const metadata: Metadata = { title: "Orders" };

export default async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  const params = await searchParams;
  const { db } = await requirePermission("orders.manage", "/admin/orders");
  const result = paginate(filterOrders(await listAllOrders(db), params), params.page);

  return (
    <>
      <PageHeader title="Orders" description="Search, filter and update customer orders."><ExportLink resource="orders" params={params} /></PageHeader>
      <Filters params={params} search="Order number, name, phone or email" dates selects={[
        { name: "status", label: "Any fulfilment", options: Object.entries(FULFILMENT_LABEL) },
        { name: "payment", label: "Any payment", options: Object.entries(PAYMENT_LABEL) },
        { name: "type", label: "Any availability", options: [["available", "In stock"], ["preorder", "Pre-order"]] },
        { name: "method", label: "Delivery or pickup", options: [["delivery", "Delivery"], ["pickup", "Pickup"]] },
      ]} />
      {result.items.length ? <Panel><OrderTable orders={result.items} /></Panel> : <EmptyState title="No orders found" />}
      <Pager base="/admin/orders" params={params} {...result} />
    </>
  );
}
