import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { paymentLabel } from "@/features/orders/status";
import { StatusBadge } from "@/features/orders/view";
import { cedis, day } from "@/lib/format";
import type { Order } from "@/lib/types";
import { table } from "./list";

export function OrderTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-x-auto">
      <table className={table}>
        <thead>
          <tr><th>Order</th><th className="max-md:hidden">Customer</th><th className="max-lg:hidden">Date</th><th className="max-sm:hidden">Payment</th><th className="max-sm:hidden">Status</th><th className="text-right">Total</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td><Link href={`/admin/orders/${o.id}`} className="inline-block py-1 font-bold underline-offset-4 hover:underline">{o.reference}</Link><span className="block text-muted-foreground md:hidden">{o.contact_name}</span><span className="mt-1 block sm:hidden"><StatusBadge status={o.fulfilment_status} /></span></td>
              <td className="max-md:hidden">{o.contact_name}</td>
              <td className="whitespace-nowrap max-lg:hidden">{day(o.created_at)}</td>
              <td className="max-sm:hidden"><Badge variant={o.payment_status === "paid" ? "available" : "neutral"}>{paymentLabel(o)}</Badge></td>
              <td className="max-sm:hidden"><StatusBadge status={o.fulfilment_status} /></td>
              <td className="text-right font-semibold whitespace-nowrap">{cedis(o.total_minor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
