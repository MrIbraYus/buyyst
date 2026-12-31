import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PAGES, UNWRITTEN_PAGES } from "@/config/pages";

export function Footer() {
  return (
    <footer className="mt-16 bg-forest text-lace">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-4">
        <div className="grid content-start gap-3">
          <Logo onDark className="h-8" />
          <p className="max-w-xs text-sm">Ready-stock and preorder shopping for Ghana. Prices in Ghana cedis.</p>
        </div>
        <nav aria-label="Shop" className="grid content-start gap-2 text-sm">
          <Link href="/shop">All products</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/search">Search</Link>
        </nav>
        <nav aria-label="Your account" className="grid content-start gap-2 text-sm">
          <Link href="/account">Account</Link>
          <Link href="/register">Create an account</Link>
          <Link href="/account/orders">My Orders</Link>
        </nav>
        <nav aria-label="Help" className="grid content-start gap-2 text-sm">
          <Link href="/about">About Buyyst</Link>
          <Link href="/contact">Contact Us</Link>
          {[PAGES.shipping, PAGES.returns, PAGES["preorder-policy"], PAGES.faq].map((p) => <Link key={p.path} href={p.path}>{p.title}</Link>)}
          {Object.entries(UNWRITTEN_PAGES).map(([slug, title]) => <Link key={slug} href={`/info/${slug}`}>{title}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
