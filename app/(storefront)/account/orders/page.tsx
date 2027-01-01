import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";
import { OrderFilter, OrderList } from "@/features/orders/list";
import { FULFILMENT_LABEL } from "@/features/orders/status";
import { customerOrders } from "@/features/orders/queries";
import { requireUser } from "@/lib/auth";
import { Package } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "My orders", robots: { index: false } };

export default async function Orders({ searchParams }: PageProps<"/account/orders">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
  const status = typeof params.status === "string" && params.status in FULFILMENT_LABEL ? params.status : "";
  const { db, user } = await requireUser("/account/orders");
  const data = await customerOrders(db, user.id);
  const orders = data.filter((o) => (!status || o.fulfilment_status === status)
    && (!q || o.reference.toLowerCase().includes(q) || o.order_items.some((i) => i.product_name.toLowerCase().includes(q))));

  return (
    <>
      <PageHeader icon={Package} title="My orders" text={data.length ? `${data.length} ${data.length === 1 ? "order" : "orders"} so far` : "Everything you buy is tracked here."} />
      <OrderFilter action="/account/orders" q={q} status={status} options={Object.entries(FULFILMENT_LABEL)} placeholder="Order number or product" />
      {orders.length ? <OrderList orders={orders} base="/account/orders" />
        : <EmptyState icon={Package} title={data.length ? "No orders match" : "No orders yet"}><Link href={data.length ? "/account/orders" : "/shop"} className="font-semibold underline">{data.length ? "Clear the search" : "Browse the shop"}</Link></EmptyState>}
    </>
  );
}
