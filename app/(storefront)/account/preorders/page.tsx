import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";
import { ItemPicture } from "@/features/orders/item-picture";
import { ItemStatus } from "@/features/orders/view";
import { customerOrders, waitingPreorders } from "@/features/orders/queries";
import { requireUser } from "@/lib/auth";
import { Clock } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "My pre-orders", robots: { index: false } };

export default async function Preorders() {
  const { db, user } = await requireUser("/account/preorders");
  const data = waitingPreorders(await customerOrders(db, user.id));

  return (
    <>
      <PageHeader icon={Clock} title="My pre-orders" text={data.length ? `${data.length} ${data.length === 1 ? "item" : "items"} on the way` : "Items you order ahead of stock."} />
      {!data.length && <EmptyState icon={Clock} title="No pre-orders waiting"><Link href="/shop?availability=preorder" className="font-semibold underline">See pre-order products</Link></EmptyState>}
      <ul className="space-y-3">
        {data.map((i) => (
          <li key={i.id}>
            <Link href={`/account/orders/${i.order.id}`} className="flex gap-3 rounded-card border bg-surface p-4">
              <ItemPicture url={i.image_url} size="lg" />
              <span className="min-w-0 flex-1">
              <span className="block font-semibold">{i.quantity} × {i.product_name}</span>
              <span className="text-sm text-muted-foreground">Order {i.order.reference}</span>
              <ItemStatus item={i} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
