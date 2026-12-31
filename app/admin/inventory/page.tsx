import { ActionForm } from "@/components/ui/action-form";
import { DataTable, PageTitle } from "@/components/ui/data";
import { adjustStock } from "@/features/admin/actions";
import { requirePermission } from "@/lib/security/guard";
import { formatDate } from "@/lib/utilities/format";

export default async function InventoryPage() {
  const { supabase } = await requirePermission("inventory.manage", "/admin/inventory");
  const [variants, movements] = await Promise.all([
    supabase.from("product_variants").select("id,sku,colour,size,products(title),inventory(on_hand,reserved,low_stock_at)").order("sku").limit(500),
    supabase.from("inventory_movements").select("id,delta,reason,created_at,product_variants(sku)").order("id", { ascending: false }).limit(20),
  ]);
  type Stock = { on_hand: number; reserved: number; low_stock_at: number };
  type Variant = { id: string; sku: string; colour: string | null; size: string | null; products: { title: string } | null; inventory: Stock | Stock[] | null };
  const rows = ((variants.data ?? []) as unknown as Variant[]).map((v) => {
    const stock = (Array.isArray(v.inventory) ? v.inventory[0] : v.inventory) ?? { on_hand: 0, reserved: 0, low_stock_at: 0 };
    return { ...v, stock, label: `${v.sku} · ${v.products?.title ?? ""} ${[v.colour, v.size].filter(Boolean).join(" ")}` };
  });
  return (
    <>
      <PageTitle title="Inventory" />
      <DataTable empty="Add product variants first" failed={Boolean(variants.error)} columns={["Variant", "On hand", "Reserved", "Free", "Level"]}
        rows={rows.map((r) => ({ key: r.id, cells: [r.label, r.stock.on_hand, r.stock.reserved, r.stock.on_hand - r.stock.reserved, r.stock.on_hand - r.stock.reserved <= r.stock.low_stock_at ? "Low" : "OK"] }))} />
      <h2 className="text-lg font-bold">Adjust stock</h2>
      <ActionForm action={adjustStock} submit="Apply change" className="grid max-w-xl gap-3">
        <select name="variant" required aria-label="Variant" className="min-h-11 rounded-control border bg-surface px-3">
          <option value="">Choose a variant…</option>
          {rows.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
        <input name="delta" type="number" required aria-label="Change in quantity" placeholder="Change, e.g. 10 or -2" className="min-h-11 rounded-control border bg-surface px-3" />
        <input name="reason" required maxLength={200} aria-label="Reason" placeholder="Reason" className="min-h-11 rounded-control border bg-surface px-3" />
      </ActionForm>
      <h2 className="text-lg font-bold">Recent changes</h2>
      <DataTable empty="No stock changes yet" columns={["SKU", "Change", "Reason", "When"]}
        rows={((movements.data ?? []) as unknown as { id: number; delta: number; reason: string; created_at: string; product_variants: { sku: string } | null }[])
          .map((m) => ({ key: String(m.id), cells: [m.product_variants?.sku, m.delta > 0 ? `+${m.delta}` : m.delta, m.reason, formatDate(m.created_at, true)] }))} />
    </>
  );
}
