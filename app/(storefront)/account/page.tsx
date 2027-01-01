import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MapPin, ShieldCheck, UserRound, Bell, Clock, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import { customerNotifications } from "@/features/notifications/queries";
import { OrderList } from "@/features/orders/list";
import { customerOrders, waitingPreorders } from "@/features/orders/queries";
import { myPermissions, requireUser } from "@/lib/auth";
import { day } from "@/lib/format";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default async function Account() {
  const { db, user, profile } = await requireUser("/account");
  const [orders, notifications] = await Promise.all([customerOrders(db, user.id), customerNotifications(db, user.id)]);
  const open = orders.filter((o) => o.fulfilment_status !== "completed" && o.fulfilment_status !== "cancelled").slice(0, 5);
  const waiting = waitingPreorders(orders).length;
  const recent = notifications.slice(0, 3);
  const staff = (await myPermissions()).length > 0;
  const stats = [
    { href: "/account/orders", icon: Package, value: orders.length, label: "Orders", colour: "bg-lime" },
    { href: "/account/preorders", icon: Clock, value: waiting, label: "Pre-orders", colour: "bg-ice" },
    { href: "/account/notifications", icon: Bell, value: notifications.filter((n) => !n.read_at).length, label: "Unread", colour: "bg-tangerine" },
  ];
  const links = [
    { href: "/account/profile", icon: UserRound, title: "Profile settings", body: profile.phone ? "Your name, email and phone numbers." : "Add your phone number before you order." },
    { href: "/account/addresses", icon: MapPin, title: "Saved addresses", body: "Where your orders should go." },
    ...(staff ? [{ href: "/admin", icon: ShieldCheck, title: "Staff area", body: "Manage the shop." }] : []),
  ];
  return (
    <>
      <PageHeader icon={UserRound} title={`Hello, ${profile.full_name || profile.email}`} text="Your orders, addresses and details in one place." />
      <ul aria-label="At a glance" className="mb-5 grid grid-cols-3 gap-2">
        {stats.map(({ href, icon: Icon, value, label, colour }) => (
          <li key={label}>
            <Link href={href} className={`flex h-full flex-col items-center rounded-card p-3 text-center text-forest transition-transform ease-brand active:scale-95 ${colour}`}>
              <Icon aria-hidden className="size-5" />
              <span className="font-display text-2xl font-bold">{value}</span>
              <span className="text-xs font-semibold">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="divide-y rounded-card border bg-surface">
        {links.map(({ href, icon: Icon, title, body }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-4 p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lime/25 text-heading"><Icon aria-hidden className="size-5" /></span>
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
