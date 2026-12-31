import Link from "next/link";
import { LogOut, Plus, Search, User } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { ADMIN_NAV, QUICK_CREATE, SUPER_NAV } from "@/features/admin/navigation";
import { signOut } from "@/features/authentication/actions";
import { requirePermission } from "@/lib/security/guard";
import { ChatAlert } from "./chat-alert";
import { Breadcrumbs, Sidebar } from "./sidebar";

export async function DashboardShell({ area, children }: { area: "admin" | "super-admin"; children: React.ReactNode }) {
  const { supabase, user } = await requirePermission(area === "admin" ? "admin.access" : "superadmin.access", `/${area}`);
  const groups = area === "admin" ? ADMIN_NAV : SUPER_NAV;
  const needed = [...new Set([...groups.flatMap((g) => g.items), ...QUICK_CREATE].map((i) => i.permission))];
  const [checks, roles] = await Promise.all([
    Promise.all(needed.map(async (p) => [p, (await supabase.rpc("has_permission", { p })).data === true] as const)),
    supabase.from("user_roles").select("roles(name)").eq("user_id", user.id),
  ]);
  const allowed = new Map(checks);
  const waiting = allowed.get("support.manage")
    ? (await supabase.from("support_tickets").select("id", { count: "exact", head: true }).eq("status", "open")).count ?? 0 : null;
  const visible = groups.map((g) => ({ ...g, items: g.items.filter((i) => allowed.get(i.permission)) })).filter((g) => g.items.length);
  const create = QUICK_CREATE.filter((i) => allowed.get(i.permission));
  const roleName = ((roles.data ?? []) as unknown as { roles: { name: string } | null }[]).map((r) => r.roles?.name).filter(Boolean).join(", ") || "Staff";
  const title = area === "admin" ? "Admin" : "Super Admin";
  const menu = "absolute right-0 z-30 mt-1 grid min-w-48 rounded-card border bg-surface p-1 text-sm shadow-lg";
  const entry = "flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold hover:bg-muted";
  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar title={title} groups={visible} logo={<Link href="/" aria-label="Buyyst home"><Logo className="h-6" /></Link>} />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-2 border-b bg-surface py-2 pr-3 pl-16 lg:pl-6">
          <div className="min-w-0 flex-1"><Breadcrumbs /></div>
          {allowed.get("catalogue.manage") && (
            <form action="/admin/products" role="search" className="hidden items-center gap-2 rounded-control border px-3 md:flex">
              <Search className="size-4 text-muted-foreground" aria-hidden />
              <input type="search" name="q" aria-label="Search products" placeholder="Search products" className="min-h-10 w-52 bg-transparent text-sm outline-none" />
            </form>
          )}
          {create.length > 0 && (
            <details className="relative">
              <summary aria-label="Create" className="flex size-11 cursor-pointer list-none items-center justify-center rounded-control bg-primary text-primary-foreground"><Plus className="size-5" aria-hidden /></summary>
              <div className={menu}>{create.map((i) => <a key={i.href} href={i.href} className={entry}>{i.label}</a>)}</div>
            </details>
          )}
          {waiting !== null && <ChatAlert initial={waiting} />}
          <ThemeToggle />
          <details className="relative">
            <summary aria-label="Your account" className="flex size-11 cursor-pointer list-none items-center justify-center rounded-control border"><User className="size-5" aria-hidden /></summary>
            <div className={menu}>
              <p className="px-3 py-2 text-muted-foreground">{user.email}<br />{roleName}</p>
              <Link href="/account" className={entry}><User className="size-4" aria-hidden />Profile</Link>
              <form action={signOut}><button className={`${entry} w-full`}><LogOut className="size-4" aria-hidden />Sign out</button></form>
            </div>
          </details>
        </header>
        <main className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
