"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Boxes, Building2, CircleHelp, Clock, ExternalLink, FolderTree, Images, LayoutDashboard, LogOut, Menu, Package, Receipt, ShoppingCart, Truck, Users, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Logo, ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import type { Permission } from "@/lib/roles";
import { cn } from "@/lib/utils";

const GROUPS = [
  { title: "Overview", links: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, need: null }] },
  { title: "Sales", links: [
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart, need: "orders.manage" },
    { href: "/admin/purchases", label: "Purchases", icon: Receipt, need: "orders.manage" },
    { href: "/admin/preorders", label: "Pre-orders", icon: Clock, need: "preorders.manage" },
  ] },
  { title: "People", links: [{ href: "/admin/users", label: "Users", icon: Users, need: "users.view" }] },
  { title: "Catalogue", links: [
    { href: "/admin/products", label: "Products", icon: Package, need: "catalogue.manage" },
    { href: "/admin/categories", label: "Categories", icon: FolderTree, need: "catalogue.manage" },
    { href: "/admin/inventory", label: "Inventory", icon: Boxes, need: "inventory.manage" },
  ] },
  { title: "Shop", links: [
    { href: "/admin/banners", label: "Banners", icon: Images, need: "banners.manage" },
    { href: "/admin/faqs", label: "FAQs", icon: CircleHelp, need: "support.manage" },
    { href: "/admin/delivery", label: "Delivery and pickup", icon: Truck, need: "settings.manage" },
    { href: "/admin/business", label: "Business settings", icon: Building2, need: "business.manage" },
  ] },
] as const;

type Who = { name: string; role: string };

function Sidebar({ permissions, who, onNavigate }: { permissions: readonly Permission[]; who: Who; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <div className="flex h-full flex-col">
      <Link href="/admin" onClick={onNavigate} className="flex h-16 shrink-0 items-center gap-2 border-b px-5">
        <Logo width={104} />
        <span className="rounded-full bg-lime px-2 py-0.5 text-xs font-bold text-forest">Staff</span>
      </Link>
      <nav aria-label="Staff" className="flex-1 overflow-y-auto p-3">
        {GROUPS.map((group) => {
          const links = group.links.filter((l) => !l.need || permissions.includes(l.need));
          return links.length > 0 && (
            <div key={group.title} className="mb-4">
              <p className="px-3 pb-1 text-xs font-bold tracking-wide text-muted-foreground uppercase">{group.title}</p>
              <ul>
                {links.map(({ href, label, icon: Icon }) => {
                  const active = href === "/admin" ? path === href : path.startsWith(href);
                  return (
                    <li key={href}>
                      <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                        className={cn("flex h-11 items-center gap-3 rounded-control px-3 text-sm font-semibold hover:bg-muted", active && "bg-primary text-primary-foreground hover:bg-primary")}>
                        <Icon aria-hidden className="size-5 shrink-0" />{label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      <div className="shrink-0 border-t p-3">
        <p className="truncate px-3 text-sm font-bold">{who.name}</p>
        <p className="px-3 pb-2 text-xs text-muted-foreground">{who.role}</p>
        <Link href="/" className="flex h-11 items-center gap-3 rounded-control px-3 text-sm font-semibold hover:bg-muted"><ExternalLink aria-hidden className="size-5" />View shop</Link>
        <form action={logout}>
          <button className="flex h-11 w-full items-center gap-3 rounded-control px-3 text-sm font-semibold hover:bg-muted"><LogOut aria-hidden className="size-5" />Sign out</button>
        </form>
      </div>
    </div>
  );
}

/** A fixed sidebar on wide screens; a drawer behind a menu button on narrow ones. */
export function AdminShell({ permissions, who, children }: { permissions: readonly Permission[]; who: Who; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-surface lg:block"><Sidebar permissions={permissions} who={who} /></aside>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur lg:justify-end lg:px-8">
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open the menu"><Menu aria-hidden /></Button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
            <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-surface shadow-xl">
              <Dialog.Title className="sr-only">Staff menu</Dialog.Title>
              <Sidebar permissions={permissions} who={who} onNavigate={() => setOpen(false)} />
              <Dialog.Close asChild><Button variant="ghost" size="icon" className="absolute top-2.5 right-2" aria-label="Close the menu"><X aria-hidden /></Button></Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <Link href="/admin" className="lg:hidden"><Logo width={96} /></Link>
        <span className="ml-auto flex gap-1"><ThemeToggle /></span>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8">{children}</main>
    </div>
  );
}
