import type { Metadata } from "next";
import { ActionForm } from "@/components/ui/action-form";
import { DataTable, PageTitle } from "@/components/ui/data";
import { Field } from "@/components/ui/field";
import { openTicket } from "@/features/account/actions";
import { requireUser } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";

export const metadata: Metadata = { title: "Chat with us", robots: { index: false } };

export default async function SupportPage() {
  const { supabase, user } = await requireUser("/account/support");
  const { data, error } = await supabase.from("support_tickets").select("id,subject,status,created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  return (
    <>
      <PageTitle title="Chat with us" />
      <DataTable empty="No chats yet" failed={Boolean(error)} columns={["Subject", "Status", "Opened"]}
        rows={(data ?? []).map((t) => ({ key: t.id, href: `/account/support/${t.id}`, cells: [t.subject, humanise(t.status), formatDate(t.created_at)] }))} />
      <h2 className="text-lg font-bold">Start a chat</h2>
      <ActionForm action={openTicket} submit="Send" className="grid max-w-xl gap-3">
        <Field label="Subject" name="subject" required maxLength={150} />
        <label className="grid gap-1.5 text-sm font-semibold">Message<textarea name="body" required rows={4} maxLength={5000} className="rounded-control border bg-surface p-3 text-base font-normal" /></label>
      </ActionForm>
    </>
  );
}
