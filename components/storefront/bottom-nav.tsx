"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, ShoppingBag, Store, UserRound } from "lucide-react";
import { CartCount } from "@/features/cart/indicator";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Home", icon: House },
  { href: "/shop", label: "Shop", icon: Store },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/account", label: "Account", icon: UserRound },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 border-t bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={cn("flex flex-col items-center gap-1 py-2 text-xs font-medium text-muted-foreground", active && "text-foreground")}>
                <span className={cn("relative rounded-full px-4 py-1 transition-colors", active && "bg-lime text-forest")}><Icon aria-hidden className="size-5" />{href === "/cart" && <CartCount />}</span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
