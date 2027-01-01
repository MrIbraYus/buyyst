import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MapPin, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import { customerNotifications } from "@/features/notifications/queries";
import { OrderList } from "@/features/orders/list";
import { customerOrders, waitingPreorders } from "@/features/orders/queries";
import { myPermissions, requireUser } from "@/lib/auth";
import { day } from "@/lib/format";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default async function Account() {
  const { db, user, profile } = await requireUser("/account");
  const [orders, notifications] = await Promise.all([customerOrders(db, user.id), customerNotifications(db, user.id)]);
  const open = orders.filter((o) => o.fulfilment_status !== "completed" && o.fulfilment_status !== "cancelled").slice(0, 5);
  const waiting = waitingPreorders(orders).length;
  const recent = notifications.slice(0, 3);
  const staff = (await myPermissions()).length > 0;
  const links = [
    { href: "/account/profile", icon: UserRound, title: "Profile settings", body: profile.phone ? "Your name, email and phone numbers." : "Add your phone number before you order." },
    { href: "/account/addresses", icon: MapPin, title: "Saved addresses", body: "Where your orders should go." },
    ...(staff ? [{ href: "/admin", icon: ShieldCheck, title: "Staff area", body: "Manage the shop." }] : []),
  ];
  return (
    <>
      <h1 className="text-2xl font-bold text-heading">Hello, {profile.full_name || profile.email}</h1>
      <ul className="mt-5 divide-y rounded-card border bg-surface">
        {links.map(({ href, icon: Icon, title, body }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-4 p-4">
              <Icon aria-hidden className="size-6 shrink-0 text-heading" />
              <span className="flex-1"><span className="block font-semibold">{title}</span><span className="text-sm text-muted-foreground">{body}</span></span>
              <ChevronRight aria-hidden className="size-5" />
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-6">
        <h2 className="mb-2 font-bold">Active orders</h2>
        {open.length ? <OrderList orders={open} base="/account/orders" /> : <p className="text-muted-foreground">Nothing on the way right now. <Link href="/shop" className="font-semibold underline">Browse the shop</Link></p>}
        {waiting > 0 && <p className="mt-2 text-sm"><Link href="/account/preorders" className="font-semibold underline">{waiting} pre-ordered {waiting === 1 ? "item" : "items"} still to arrive</Link></p>}
      </section>
      {recent.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-bold">Recent notifications</h2>
          <ul className="divide-y rounded-card border bg-surface">
            {recent.map((n) => <li key={n.id}><Link href="/account/notifications" className="flex justify-between gap-3 p-4"><span>{n.title}</span><span className="shrink-0 text-sm text-muted-foreground">{day(n.created_at)}</span></Link></li>)}
          </ul>
        </section>
      )}
      <form action={logout} className="mt-6"><Button variant="outline">Sign out</Button></form>
    </>
  );
}
