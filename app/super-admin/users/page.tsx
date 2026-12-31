import { ActionForm } from "@/components/ui/action-form";
import { DataTable, PageTitle } from "@/components/ui/data";
import { setUserStatus } from "@/features/admin/actions";
import { requirePermission } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { supabase, user } = await requirePermission("roles.manage", "/super-admin/users");
  const q = String((await searchParams).q ?? "").slice(0, 100);
  let query = supabase.from("profiles").select("id,full_name,email,phone,status,created_at,deletion_requested_at").order("created_at", { ascending: false }).limit(100);
  if (q) query = query.ilike("email", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error } = await query;
  return (
    <>
      <PageTitle title="Users" />
      <form role="search"><input type="search" name="q" defaultValue={q} aria-label="Search by email" placeholder="Search by email" className="min-h-11 w-full max-w-md rounded-control border bg-surface px-3" /></form>
      <DataTable empty="No users found" failed={Boolean(error)} columns={["Name", "Contact", "Joined", "Status", "Action"]}
        rows={(data ?? []).map((u) => ({
          key: u.id,
          cells: [u.full_name || "—", `${u.email ?? ""} ${u.phone ?? ""}`, formatDate(u.created_at), `${humanise(u.status)}${u.deletion_requested_at ? " · deletion requested" : ""}`,
            u.id === user.id ? "You" : (
              <ActionForm action={setUserStatus} submit={u.status === "active" ? "Suspend" : "Reactivate"}>
                <input type="hidden" name="user_id" value={u.id} />
                <input type="hidden" name="status" value={u.status === "active" ? "suspended" : "active"} />
              </ActionForm>
            )],
        }))} />
    </>
  );
}
