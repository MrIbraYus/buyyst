import { Badge } from "@/components/ui/badge";
import { day, moment } from "@/lib/format";
import type { HistoryEntry, Order, OrderItem } from "@/lib/types";
import { FULFILMENT_LABEL, statusTone } from "./status";

export type Destination = Pick<Order, "method" | "delivery_address" | "pickup_location">;

export function StatusBadge({ status }: { status: Order["fulfilment_status"] }) {
  return <Badge variant={statusTone(status)}>{FULFILMENT_LABEL[status]}</Badge>;
}

/** The delivery address or pickup point, as it was when the order was placed. */
export function Destination({ order }: { order: Destination }) {
  const to = order.method === "delivery" ? order.delivery_address : order.pickup_location;
  if (!to) return null;
  const lines = order.method === "delivery"
    ? [to.recipient_name, [to.street, to.area, to.area?.startsWith(to.city ?? "") ? null : to.city, to.region].filter(Boolean).join(", "), to.ghana_post_gps, to.landmark && `Near ${to.landmark}`, to.instructions, to.estimated_period && `Estimated delivery: ${to.estimated_period}`]
    : [to.name, to.address, to.opening_hours, to.contact_phone, to.instructions];
  return <address className="text-sm not-italic">{lines.filter(Boolean).map((line, i) => <span key={i} className="block">{line}</span>)}</address>;
}

export function ItemStatus({ item }: { item: Pick<OrderItem, "fulfilment_status" | "is_preorder" | "ready_from" | "ready_to"> }) {
  const waiting = item.is_preorder && ["order_received", "awaiting_availability"].includes(item.fulfilment_status);
  return (
    <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <StatusBadge status={item.fulfilment_status} />
      {waiting && (item.ready_from ? `Expected ${day(item.ready_from)}${item.ready_to && item.ready_to !== item.ready_from ? ` to ${day(item.ready_to)}` : ""}` : "Estimated 5–14 days")}
    </span>
  );
}

export function Timeline({ entries }: { entries: Pick<HistoryEntry, "id" | "status" | "customer_message" | "created_at">[] }) {
  return (
    <ol className="space-y-4 border-l-2 border-primary pl-4">
      {[...entries].sort((a, b) => b.id - a.id).map((e) => (
        <li key={e.id}>
          <p className="font-semibold">{FULFILMENT_LABEL[e.status]}</p>
          {e.customer_message && <p className="text-sm">{e.customer_message}</p>}
          <p className="text-xs text-muted-foreground">{moment(e.created_at)}</p>
        </li>
      ))}
    </ol>
  );
}
