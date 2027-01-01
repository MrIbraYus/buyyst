import Form from "next/form";
import Link from "next/link";
import { ItemPicture } from "./item-picture";
import { cedis, day } from "@/lib/format";
import { PAYMENT_LABEL, type FulfilmentStatus, type PaymentStatus } from "./status";
import { StatusBadge } from "./view";

type Order = { order_items: { id: string; image_url: string | null; product_name: string }[]; id: string; reference: string; created_at: string; total_minor: number; payment_status: PaymentStatus; fulfilment_status: FulfilmentStatus; contact_name?: string };

export function OrderList({ orders, base }: { orders: Order[]; base: string }) {
  return (
    <ul className="divide-y rounded-card border bg-surface">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`${base}/${o.id}`} className="flex items-start gap-3 p-4">
            <span className="relative shrink-0">
              <ItemPicture url={o.order_items[0]?.image_url ?? null} size="lg" />
              {o.order_items.length > 1 && <span className="absolute -right-1 -bottom-1 rounded-full bg-lime px-1.5 text-xs font-bold text-forest">+{o.order_items.length - 1}</span>}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{o.reference}</span>
              <span className="line-clamp-1 text-sm">{o.order_items.map((i) => i.product_name).join(", ")}</span>
              <span className="block text-sm text-muted-foreground">{[o.contact_name, day(o.created_at), PAYMENT_LABEL[o.payment_status]].filter(Boolean).join(" · ")}</span>
              <span className="mt-1 flex flex-wrap items-center justify-between gap-2"><span className="font-display font-bold">{cedis(o.total_minor)}</span><StatusBadge status={o.fulfilment_status} /></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Search box and status filter: no page reload, and they still work without scripts. */
export function OrderFilter({ action, q, status, options, placeholder }: { action: string; q: string; status: string; options: [string, string][]; placeholder: string }) {
  const box = "h-11 rounded-control border border-input bg-surface px-3 text-base";
  return (
    <Form action={action} className="mb-4 flex flex-wrap gap-2">
      <input type="search" name="q" defaultValue={q} placeholder={placeholder} aria-label={placeholder} className={`${box} min-w-0 flex-1`} />
      <select name="status" defaultValue={status} aria-label="Status" className={box}>
        <option value="">All statuses</option>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <button className="h-11 rounded-full bg-primary px-5 font-semibold text-primary-foreground">Search</button>
    </Form>
  );
}
