import { PageTitle } from "@/components/ui/data";
import { requirePermission } from "@/lib/security/guard";

export default async function SuperAdminOverview() {
  const { supabase } = await requirePermission("superadmin.access", "/super-admin");
  const count = async (table: string, column?: string, value?: string) => {
    let query = supabase.from(table).select("*", { count: "exact", head: true });
    if (column) query = query.eq(column, value!);
    const { count: n, error } = await query;
    return error ? "—" : String(n ?? 0);
  };
  const stats = [["Users", await count("profiles")], ["Staff role grants", await count("user_roles")], ["Products", await count("products")],
    ["Orders", await count("orders")], ["Awaiting payment", await count("orders", "status", "awaiting_payment")], ["Failed payments", await count("payments", "status", "failed")]];
  return (
    <>
      <PageTitle title="Platform overview" />
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map(([label, value]) => <div key={label} className="rounded-card border bg-surface p-4"><dt className="text-sm">{label}</dt><dd className="text-2xl font-bold">{value}</dd></div>)}
      </dl>
    </>
  );
}
