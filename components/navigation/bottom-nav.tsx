"use client";
import { Heart, House, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utilities/cn";

const ITEMS = [
  { href: "/", label: "Home", icon: House },
  { href: "/categories", label: "Categories", icon: LayoutGrid },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/account", label: "Account", icon: User },
];

export function BottomNav() {
  const path = usePathname();
  const reduced = useReducedMotion();
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 border-t bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href) || (href === "/categories" && path.startsWith("/category/"));
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={cn("relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold", active ? "text-foreground" : "text-muted-foreground")}>
                {active && <motion.span layoutId="nav-active" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} className="absolute top-1.5 h-8 w-14 rounded-full bg-accent" />}
                <Icon aria-hidden className={cn("relative size-5", active && "text-accent-foreground")} />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
