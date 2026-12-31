import type { Metadata } from "next";
import Link from "next/link";
import { LiveRefresh } from "@/components/support/live-refresh";
import { NoticeSound } from "@/components/support/notice-sound";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/data";
import { markAllRead } from "@/features/account/actions";
import { requireUser } from "@/lib/security/guard";
import { formatDate } from "@/lib/utilities/format";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };

export default async function NotificationsPage() {
  const { supabase, user } = await requireUser("/account/notifications");
  const { data } = await supabase.from("notifications").select("id,title,body,href,read_at,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
  const preferences = (await supabase.from("user_preferences").select("sound_enabled").eq("user_id", user.id).maybeSingle()).data;
  return (
    <>
      <LiveRefresh seconds={20} />
      {preferences?.sound_enabled !== false && <NoticeSound unread={(data ?? []).filter((n) => !n.read_at).length} />}
      <PageTitle title="Notifications">{data?.some((n) => !n.read_at) && <form action={markAllRead}><Button variant="outline">Mark all read</Button></form>}</PageTitle>
      {data?.length ? (
        <ul className="divide-y rounded-card border bg-surface">
          {data.map((n) => <li key={n.id} className="p-4 text-sm"><p className={n.read_at ? "" : "font-bold"}>{n.title}{!n.read_at && " · New"}</p><p>{n.body}</p>{n.href?.startsWith("/account/") && <Link href={n.href} className="font-semibold underline">View order</Link>}<p className="text-muted-foreground">{formatDate(n.created_at, true)}</p></li>)}
        </ul>
      ) : <EmptyState title="No notifications yet">Order updates will appear here.</EmptyState>}
    </>
  );
}
