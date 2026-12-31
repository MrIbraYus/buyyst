import { Bell, Heart, Search, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "./theme-toggle";

function IconLink({ href, label, icon: Icon, className = "" }: { href: string; label: string; icon: typeof Bell; className?: string }) {
  return (
    <Link href={href} aria-label={label} className={`grid size-11 shrink-0 place-content-center rounded-full border bg-surface ${className}`}>
      <Icon aria-hidden className="size-5" />
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 lg:flex-nowrap lg:gap-6">
        <Link href="/" aria-label="Buyyst home" className="mr-auto lg:mr-0"><Logo className="h-7 lg:h-8" /></Link>
        <nav aria-label="Main" className="hidden gap-5 text-sm font-semibold lg:flex">
          <Link href="/shop">Shop</Link>
          <Link href="/categories">Categories</Link>
        </nav>
        <form action="/search" role="search" className="order-last flex w-full items-center gap-2 rounded-full border bg-surface px-4 lg:order-none lg:flex-1">
          <Search aria-hidden className="size-5 text-muted-foreground" />
          <input type="search" name="q" aria-label="Search products" placeholder="Search Buyyst" className="min-h-11 w-full bg-transparent text-base outline-none" />
        </form>
        <ThemeToggle />
        <IconLink href="/account" label="Account" icon={User} className="hidden lg:grid" />
        <IconLink href="/wishlist" label="Wishlist" icon={Heart} className="hidden lg:grid" />
        <IconLink href="/account/notifications" label="Notifications" icon={Bell} />
        <IconLink href="/cart" label="Cart" icon={ShoppingBag} />
      </div>
    </header>
  );
}
