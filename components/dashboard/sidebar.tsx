"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { activeHref, type NavGroup } from "@/features/admin/navigation";

const KEY = "buyyst-sidebar";
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const read = () => { try { return localStorage.getItem(KEY) === "closed"; } catch { return false; } };
const setCollapsed = (closed: boolean) => { localStorage.setItem(KEY, closed ? "closed" : "open"); listeners.forEach((l) => l()); };

export function Sidebar({ title, groups, logo }: { title: string; groups: NavGroup[]; logo: React.ReactNode }) {
  const pathname = usePathname();
  const active = activeHref(pathname, groups);
  const collapsed = useSyncExternalStore(subscribe, read, () => false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  const icon = "flex size-11 items-center justify-center rounded-control hover:bg-muted";
  return (
    <>
      <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className={`${icon} absolute top-2 left-2 z-20 border lg:hidden`}><Menu className="size-5" aria-hidden /></button>
      {open && <div aria-hidden className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 flex-col overflow-y-auto border-r bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:shrink-0 ${open ? "flex" : "hidden"} ${collapsed ? "lg:w-16" : "lg:w-60"}`}>
        <div className="flex items-center justify-between gap-2 p-3">
          <span className={collapsed ? "lg:hidden" : ""}>{logo}</span>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className={`${icon} lg:hidden`}><X className="size-5" aria-hidden /></button>
          <button type="button" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)} className={`${icon} max-lg:hidden`}>
            {collapsed ? <PanelLeftOpen className="size-5" aria-hidden /> : <PanelLeftClose className="size-5" aria-hidden />}
          </button>
        </div>
        <nav aria-label={title} className="grid content-start gap-1 px-2 pb-6">
          {groups.map((g) => (
            <details key={g.label} open className="group">
              <summary className={`cursor-pointer px-2 py-2 text-xs font-bold tracking-wide text-muted-foreground uppercase ${collapsed ? "lg:hidden" : ""}`}>{g.label}</summary>
              <ul className="grid gap-0.5">
                {g.items.map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} onClick={() => setOpen(false)} title={collapsed ? i.label : undefined} aria-current={active === i.href ? "page" : undefined}
                      className="flex min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
                      <span className={collapsed ? "lg:hidden" : ""}>{i.label}</span>
                      {collapsed && <span aria-hidden className="hidden w-full text-center lg:block">{i.label.slice(0, 2)}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </aside>
    </>
  );
}

export function Breadcrumbs() {
  const parts = usePathname().split("/").filter(Boolean);
  const name = (part: string) => (/^[0-9a-f-]{36}$/i.test(part) ? "Details" : part === "admin" ? "Admin" : part.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()));
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {parts.map((part, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden className="text-muted-foreground">/</span>}
            {i === parts.length - 1 ? <span aria-current="page" className="font-semibold">{name(part)}</span>
              : <Link href={`/${parts.slice(0, i + 1).join("/")}`} className="text-muted-foreground hover:underline">{name(part)}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
