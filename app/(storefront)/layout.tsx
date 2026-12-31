import { BottomNav } from "@/components/navigation/bottom-nav";
import { Footer } from "@/components/navigation/footer";
import { Header } from "@/components/navigation/header";
import { Support } from "@/components/support/support";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-accent focus:p-3 focus:text-accent-foreground">Skip to content</a>
      <Header />
      <main id="content" className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-4">{children}</main>
      <div className="pb-20 lg:pb-0"><Footer /></div>
      <Support />
      <BottomNav />
    </>
  );
}
