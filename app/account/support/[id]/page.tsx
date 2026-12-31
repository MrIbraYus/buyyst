import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveRefresh } from "@/components/support/live-refresh";
import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { replyTicket } from "@/features/account/actions";
import { requireUser } from "@/lib/security/guard";
import { formatDate } from "@/lib/utilities/format";

export const metadata: Metadata = { title: "Ticket", robots: { index: false } };

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser(`/account/support/${id}`);
  const { data } = await supabase.from("support_tickets").select("id,subject,support_messages(id,author,body,created_at)").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!data) notFound();
  const messages = (data.support_messages as { id: string; author: string; body: string; created_at: string }[]).sort((a, b) => a.created_at.localeCompare(b.created_at));
  return (
    <>
      <PageTitle title={data.subject} />
      <LiveRefresh />
      <p className="text-sm text-muted-foreground">Replies appear here by themselves.</p>
      <ul className="grid gap-2">
        {messages.map((m) => <li key={m.id} className="rounded-card border bg-surface p-3 text-sm"><p className="text-muted-foreground">{m.author === user.id ? "You" : "Buyyst"} · {formatDate(m.created_at, true)}</p><p className="whitespace-pre-line">{m.body}</p></li>)}
      </ul>
      <ActionForm action={replyTicket} submit="Send" className="grid max-w-xl gap-3">
        <input type="hidden" name="ticket_id" value={data.id} />
        <textarea name="body" aria-label="Reply" required rows={3} className="rounded-control border bg-surface p-3" />
      </ActionForm>
    </>
  );
}
