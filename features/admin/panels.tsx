import { LiveRefresh } from "@/components/support/live-refresh";
import { ActionForm } from "@/components/ui/action-form";
import { serverClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utilities/format";
import { replyAsStaff, setRolePermissions } from "./actions";

// Rendered only after ResourceEditor has checked the permission; RLS applies as well.

export async function TicketPanel({ ticketId }: { ticketId: string }) {
  const supabase = (await serverClient())!;
  const [{ data }, ticket] = await Promise.all([
    supabase.from("support_messages").select("id,author,body,created_at").eq("ticket_id", ticketId).order("created_at"),
    supabase.from("support_tickets").select("user_id").eq("id", ticketId).maybeSingle(),
  ]);
  return (
    <>
      <h2 className="text-lg font-bold">Conversation</h2>
      <LiveRefresh />
      <ul className="grid max-w-xl gap-2">
        {(data ?? []).map((m) => <li key={m.id} className="rounded-card border bg-surface p-3 text-sm"><p className="text-muted-foreground">{m.author === ticket.data?.user_id ? "Customer" : "Team"} · {formatDate(m.created_at, true)}</p><p className="whitespace-pre-line">{m.body}</p></li>)}
      </ul>
      <ActionForm action={replyAsStaff} submit="Send reply" className="grid max-w-xl gap-3">
        <input type="hidden" name="ticket_id" value={ticketId} />
        <textarea name="body" aria-label="Reply" rows={3} required className="rounded-control border bg-surface p-3" />
      </ActionForm>
    </>
  );
}

export async function RolePanel({ roleId, locked }: { roleId: string; locked: boolean }) {
  const supabase = (await serverClient())!;
  const [all, has] = await Promise.all([
    supabase.from("permissions").select("key,description").order("key"),
    supabase.from("role_permissions").select("permission_key").eq("role_id", roleId),
  ]);
  const selected = new Set((has.data ?? []).map((r) => r.permission_key));
  if (locked) return <p className="text-sm text-muted-foreground">Super Admin always has every permission.</p>;
  return (
    <ActionForm action={setRolePermissions} submit="Save permissions">
      <input type="hidden" name="role_id" value={roleId} />
      <div className="grid gap-2 sm:grid-cols-2">
        {(all.data ?? []).map((p) => <label key={p.key} className="flex gap-2 text-sm"><input type="checkbox" name="permission" value={p.key} defaultChecked={selected.has(p.key)} />{p.description} <span className="text-muted-foreground">({p.key})</span></label>)}
      </div>
    </ActionForm>
  );
}
