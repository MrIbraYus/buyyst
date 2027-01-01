import Link from "next/link";
import { Bell, Heart, ShoppingBag, UserRound } from "lucide-react";
import { Logo, ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { CartCount } from "@/features/cart/indicator";
import { listCategories } from "@/features/catalogue/queries";
import { unreadCount } from "@/lib/auth";
import { SearchBox } from "./search-box";

export async function Header() {
  const [categories, unread] = await Promise.all([listCategories(), unreadCount().catch(() => 0)]);
  return (
    <header className="site-header sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
        <Link href="/" className="shrink-0">
          <Logo width={118} priority />
        </Link>
        <nav aria-label="Main" className="hidden gap-1 md:flex">
          <Button asChild variant="ghost"><Link href="/shop">Shop</Link></Button>
          <Button asChild variant="ghost"><Link href="/categories">Categories</Link></Button>
        </nav>
        <div className="order-last w-full md:order-none md:w-auto md:flex-1"><SearchBox /></div>
        <div className="ml-auto flex gap-1 md:gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="icon" className="relative">
            <Link href="/account/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
              <Bell />
              {unread > 0 && <span aria-hidden className="absolute top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-tangerine px-1 text-xs font-bold text-forest">{unread > 9 ? "9+" : unread}</span>}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon"><Link href="/wishlist" aria-label="Wishlist"><Heart /></Link></Button>
          <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex"><Link href="/account" aria-label="Account"><UserRound /></Link></Button>
          <Button asChild variant="ghost" size="icon" className="relative hidden md:inline-flex"><Link href="/cart" aria-label="Cart" data-cart><ShoppingBag /><CartCount /></Link></Button>
        </div>
      </div>
      {categories.length > 0 && (
        <nav aria-label="Categories" className="mx-auto hidden max-w-6xl gap-5 overflow-x-auto px-4 pb-3 text-sm font-medium md:flex">
          {categories.map((c) => <Link key={c.id} href={`/shop?category=${c.slug}`} className="whitespace-nowrap text-muted-foreground hover:text-heading">{c.name}</Link>)}
        </nav>
      )}
    </header>
  );
}
