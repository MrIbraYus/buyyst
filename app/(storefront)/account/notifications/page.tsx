import type { Metadata } from "next";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { markAllRead, openNotification } from "@/features/notifications/actions";
import { SoundToggle } from "@/features/notifications/alerts";
import { customerNotifications } from "@/features/notifications/queries";
import { requireUser } from "@/lib/auth";
import { moment } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };

export default async function Notifications() {
  const { db, user } = await requireUser("/account/notifications");
  const data = await customerNotifications(db, user.id);
  const unread = data.filter((n) => !n.read_at).length;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-heading">Notifications</h1>
        {unread > 0 && <form action={markAllRead}><Button variant="outline">Mark all read</Button></form>}
      </div>
      <SoundToggle />
      {!data.length && <EmptyState title="Nothing yet"><p>Updates about your orders appear here.</p></EmptyState>}
      <ul className="space-y-2">
        {data.map((n) => (
          <li key={n.id}>
            <form action={openNotification}>
              <input type="hidden" name="id" value={n.id} />
              <button className={cn("block w-full rounded-card border bg-surface p-4 text-left", !n.read_at && "border-primary")}>
                <span className="flex items-center gap-2 font-semibold">{!n.read_at && <span className="size-2 shrink-0 rounded-full bg-tangerine"><span className="sr-only">Unread</span></span>}{n.title}</span>
                <span className="block text-sm">{n.body}</span>
                <span className="block text-xs text-muted-foreground">{moment(n.created_at)}</span>
              </button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
