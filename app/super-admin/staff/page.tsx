import { ActionForm } from "@/components/ui/action-form";
import { DataTable, PageTitle } from "@/components/ui/data";
import { grantRole, revokeRole } from "@/features/admin/actions";
import { requirePermission } from "@/lib/security/guard";

export default async function StaffPage() {
  const { supabase } = await requirePermission("roles.manage", "/super-admin/staff");
  const [grants, roles] = await Promise.all([
    supabase.from("user_roles").select("user_id,role_id,roles(name),profiles!user_roles_user_id_fkey(full_name,email)"),
    supabase.from("roles").select("id,name").order("name"),
  ]);
  type Grant = { user_id: string; role_id: string; roles: { name: string } | null; profiles: { full_name: string; email: string } | null };
  return (
    <>
      <PageTitle title="Staff" />
      <DataTable empty="No staff yet" failed={Boolean(grants.error)} columns={["Person", "Role", "Remove"]}
        rows={((grants.data ?? []) as unknown as Grant[]).map((g) => ({
          key: `${g.user_id}:${g.role_id}`,
          cells: [g.profiles?.full_name || g.profiles?.email, g.roles?.name,
            <ActionForm key="r" action={revokeRole} submit="Remove role" className="grid gap-1">
              <input type="hidden" name="user_id" value={g.user_id} />
              <input type="hidden" name="role_id" value={g.role_id} />
              <label className="flex gap-2"><input type="checkbox" name="confirm" />Confirm</label>
            </ActionForm>],
        }))} />
      <h2 className="text-lg font-bold">Give someone a role</h2>
      <ActionForm action={grantRole} submit="Grant role" className="grid max-w-md gap-3">
        <input type="email" name="email" required aria-label="Account email" placeholder="Their account email" className="min-h-11 rounded-control border bg-surface px-3" />
        <select name="role_id" required aria-label="Role" className="min-h-11 rounded-control border bg-surface px-3">
          <option value="">Choose a role…</option>
          {(roles.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </ActionForm>
    </>
  );
}
