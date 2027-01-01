import { ScrollState } from "@/components/motion/scroll-state";
import { BottomNav } from "@/components/storefront/bottom-nav";
import { Footer } from "@/components/storefront/footer";
import { FooterGate } from "@/components/storefront/footer-gate";
import { Header } from "@/components/storefront/header";
import { CartSync } from "@/features/cart/indicator";
import { NotificationAlerts } from "@/features/notifications/alerts";
import { getSession } from "@/lib/auth";

// Read the catalogue on each request, so staff changes show straight away.
export const dynamic = "force-dynamic";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  // A failure here must not take the whole shop down.
  const session = await getSession().catch(() => null);
  return (
    <>
      <CartSync userId={session?.user.id ?? null} />
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-lime focus:p-3">Skip to content</a>
      <Header />
      <main id="content" className="min-h-[70dvh]">{children}</main>
      <FooterGate><Footer /></FooterGate>
      <BottomNav />
      <ScrollState />
      {session && <NotificationAlerts userId={session.user.id} />}
    </>
  );
}
