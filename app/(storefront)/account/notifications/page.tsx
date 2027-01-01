import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Bell, BellRing, CalendarClock, ChevronRight, PackageCheck, ShoppingBag, Truck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markAllRead, openNotification } from "@/features/notifications/actions";
import { SoundToggle } from "@/features/notifications/alerts";
import { customerNotifications } from "@/features/notifications/queries";
import { requireUser } from "@/lib/auth";
import { day, moment } from "@/lib/format";
import type { Notification } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/storefront/page-header";
import { EmptyState } from "@/components/storefront/empty-state";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };

const ICONS: Record<string, LucideIcon> = { order_placed: ShoppingBag, payment_confirmed: BadgeCheck, delivery_fee: Truck, preorder_date: CalendarClock, product_available: PackageCheck };

/** Today's first, then the rest. */
function grouped(all: Notification[]) {
  const today = day(new Date().toISOString());
  return [
    { title: "Today", items: all.filter((n) => day(n.created_at) === today) },
    { title: "Earlier", items: all.filter((n) => day(n.created_at) !== today) },
  ].filter((g) => g.items.length);
}

export default async function Notifications() {
  const { db, user } = await requireUser("/account/notifications");
  const data = await customerNotifications(db, user.id);
  const unread = data.filter((n) => !n.read_at).length;

  return (
    <>
      <PageHeader icon={unread ? BellRing : Bell} title="Notifications" className="mb-3"
        text={unread ? `${unread} new ${unread === 1 ? "update" : "updates"} for you` : "You are all caught up"}>
        {unread > 0 && <form action={markAllRead}><Button variant="accent" className="w-full sm:w-auto">Mark all read</Button></form>}
      </PageHeader>

      <div className="mt-3 rounded-card border bg-surface px-4 py-1"><SoundToggle /></div>

      {!data.length && (
        <div className="mt-6">
          <EmptyState icon={Bell} title="Nothing yet">
            <p>Updates about your orders appear here.</p>
            <Button asChild className="mt-4"><Link href="/shop">Browse the shop</Link></Button>
          </EmptyState>
        </div>
      )}

      {grouped(data).map((group) => (
        <section key={group.title} className="mt-6">
          <h2 className="mb-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">{group.title}</h2>
          <ul className="space-y-2">
            {group.items.map((n) => {
              const Icon = ICONS[n.type] ?? Bell;
              return (
                <li key={n.id}>
                  <form action={openNotification}>
                    <input type="hidden" name="id" value={n.id} />
                    <button className={cn("flex w-full items-start gap-3 rounded-card border bg-surface p-4 text-left transition-transform duration-150 ease-brand active:scale-[0.98]", !n.read_at && "border-primary bg-lime/10")}>
                      <span className={cn("relative grid size-11 shrink-0 place-items-center rounded-full", n.read_at ? "bg-muted text-muted-foreground" : "bg-lime text-forest")}>
                        <Icon aria-hidden className="size-5" />
                        {!n.read_at && <span className="absolute top-0 right-0 size-3 rounded-full border-2 border-surface bg-tangerine"><span className="sr-only">Unread</span></span>}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold break-words">{n.title}</span>
                        <span className="block text-sm">{n.body}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">{moment(n.created_at)}</span>
                      </span>
                      <ChevronRight aria-hidden className="size-5 shrink-0 self-center text-muted-foreground" />
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
