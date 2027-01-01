import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { changeRole } from "@/features/admin/actions";
import { control, Filters, PageHeader, Pager, Panel } from "@/features/admin/list";
import { paginate } from "@/features/admin/queries";
import { filterUsers, ROLE_NAMES } from "@/features/admin/users";
import { myPermissions, requirePermission } from "@/lib/auth";
import { rows } from "@/lib/db";
import { day, phoneLabel } from "@/lib/format";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Users" };

export default async function Users({ searchParams }: PageProps<"/admin/users">) {
  const params = await searchParams;
  const { db, user } = await requirePermission("users.view", "/admin/users");
  const assign = (await myPermissions()).includes("roles.manage");
  const found = filterUsers(await rows<Profile>(db.collection("users")), params);
  const shown = paginate(found, params.page);
  return (
    <>
      <PageHeader title="Users" description="Everyone with an account. A new role applies from the person's next click." />
      <Filters params={params} search="Search name, email or phone" selects={[{ name: "role", label: "All roles", options: Object.entries(ROLE_NAMES) }]} />
      {/* Rows that wrap, so the role is on screen on a phone without scrolling sideways. */}
      <Panel>
        <ul className="divide-y">
          {shown.items.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div className="min-w-0 break-words">
                <span className="block font-semibold">{u.full_name || "No name yet"}{u.id === user.id && " (you)"}</span>
                <span className="block text-muted-foreground">{u.email}</span>
                <span className="block text-muted-foreground">{[u.phone && phoneLabel(u.phone), u.created_at && `Joined ${day(u.created_at)}`].filter(Boolean).join(" · ")}</span>
                {u.status === "suspended" && <span className="block text-destructive">Suspended</span>}
              </div>
              {assign && u.id !== user.id ? (
                // The key resets the choice once the new role is saved.
                <form key={u.role} action={changeRole.bind(null, u.id)} className="flex gap-2">
                  <select name="role" defaultValue={u.role} aria-label={`Role for ${u.full_name || u.email}`} className={control}>
                    {Object.entries(ROLE_NAMES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <Button type="submit" variant="outline">Save</Button>
                </form>
              ) : <span className="font-semibold">{ROLE_NAMES[u.role]}</span>}
            </li>
          ))}
        </ul>
        {!found.length && <p className="p-4 text-sm text-muted-foreground">No one matches that search.</p>}
      </Panel>
      <Pager base="/admin/users" params={params} {...shown} />
    </>
  );
}
