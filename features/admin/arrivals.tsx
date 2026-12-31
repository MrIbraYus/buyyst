import Link from "next/link";
import { ActionForm } from "@/components/ui/action-form";
import { serverClient } from "@/lib/supabase/server";
import { changeArrivalDate, recordArrival } from "./order-actions";

const control = "min-h-11 min-w-0 rounded-control border bg-surface px-3 text-base font-normal";
const label = "grid min-w-0 gap-1 text-sm font-semibold";

type Waiting = { variant_id: string; variant_label: string; title: string; quantity: number; allocated_quantity: number };

/** Paid preorders still waiting for goods, one block per option. Callers check the permission; RLS applies too. */
export async function Arrivals({ variantIds }: { variantIds: string[] }) {
  if (!variantIds.length) return null;
  const supabase = (await serverClient())!;
  const { data } = await supabase.from("order_items").select("variant_id,variant_label,title,quantity,allocated_quantity")
    .in("variant_id", variantIds).eq("is_preorder", true).not("preorder_stage", "is", null);
  const waiting = new Map<string, { name: string; units: number; customers: number }>();
  for (const i of (data ?? []) as Waiting[]) {
    if (i.allocated_quantity >= i.quantity) continue;
    const row = waiting.get(i.variant_id) ?? { name: `${i.title} ${i.variant_label}`.trim(), units: 0, customers: 0 };
    waiting.set(i.variant_id, { ...row, units: row.units + i.quantity - i.allocated_quantity, customers: row.customers + 1 });
  }
  return [...waiting].map(([variant, w]) => (
    <section key={variant} className="grid max-w-3xl gap-3 rounded-card border bg-surface p-4" aria-label={`Arrivals for ${w.name}`}>
      <h2 className="font-bold">{w.name}: {w.units} paid unit{w.units === 1 ? "" : "s"} waiting on {w.customers} order line{w.customers === 1 ? "" : "s"}</h2>
      <p className="text-sm"><Link href="/admin/preorders" className="underline">See who is waiting</Link></p>
      <ActionForm action={recordArrival} submit="Record arrival" className="grid gap-2">
        <input type="hidden" name="variant" value={variant} />
        <label className={label}>Units that arrived<input name="quantity" inputMode="numeric" required className={`${control} max-w-40`} /></label>
        <p className="text-sm text-muted-foreground">The oldest orders are served first and told. Extra units go into stock.</p>
      </ActionForm>
      <details>
        <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold underline">Change the expected date</summary>
        <ActionForm action={changeArrivalDate} submit="Change date and notify" className="mt-2 grid gap-2">
          <input type="hidden" name="variant" value={variant} />
          <div className="grid gap-2 sm:grid-cols-2">
            <label className={label}>New expected date<input type="date" name="from" required className={control} /></label>
            <label className={label}>Latest date (optional)<input type="date" name="to" className={control} /></label>
          </div>
          <label className={label}>Explanation for customers<input name="reason" required maxLength={300} className={control} /></label>
        </ActionForm>
      </details>
    </section>
  ));
}
