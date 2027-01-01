import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Banknote, MapPin, MessageCircle, PhoneCall, Truck } from "lucide-react";
import { BannerCarousel } from "@/components/storefront/banner-carousel";
import { CategoryTiles } from "@/components/storefront/category-tiles";
import { EmptyState } from "@/components/storefront/empty-state";
import { ProductCard, ProductGrid } from "@/components/storefront/product-card";
import { Section } from "@/components/storefront/section";
import { Button } from "@/components/ui/button";
import { getBusiness, listBanners, listCategories, listProducts, type ProductCardData } from "@/features/catalogue/queries";
import { whatsappLink } from "@/lib/format";

/** A swipeable row, used where a grid would repeat the section above. */
function Rail({ products }: { products: ProductCardData[] }) {
  return (
    <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
      {products.map((p) => <li key={p.id} className="w-40 shrink-0 snap-start md:w-60"><ProductCard product={p} sizes="(min-width: 768px) 240px, 160px" /></li>)}
    </ul>
  );
}

const REASONS = [
  { icon: BadgeCheck, title: "Clear availability", body: "Every product says whether it is in stock or on pre-order." },
  { icon: Banknote, title: "Priced in cedis", body: "Prices are shown in Ghana Cedi." },
  { icon: PhoneCall, title: "We call you", body: "Staff contact you to arrange delivery or collection." },
];

export default async function Home() {
  const [banners, categories, available, preorders, featured, latest, offers, contact] = await Promise.all([
    listBanners(), listCategories(),
    listProducts({ availability: "available" }, 8), listProducts({ availability: "preorder" }, 8),
    listProducts({ featured: "1" }, 3), listProducts({}, 10), listProducts({ offers: "1" }, 8), getBusiness(),
  ]);

  return (
    <>
      <h1 className="sr-only">Buyyst: available and pre-order products across Ghana</h1>
      <div className="mx-auto max-w-6xl px-4 pt-4">
        {banners.length > 0 ? <BannerCarousel banners={banners} /> : (
          <div className="flex items-center justify-between gap-4 overflow-hidden rounded-card bg-forest px-6 py-10 text-lace md:px-12 md:py-16">
            <div>
              <p className="font-display text-2xl font-bold md:text-4xl">Shop now, or pre-order.</p>
              <p className="mt-2 text-sm md:text-base">Delivery and pickup across Ghana.</p>
              <Button asChild variant="accent" className="mt-5"><Link href="/shop">Browse the shop</Link></Button>
            </div>
            <Image src="/brand/mark-on-dark.png" alt="" width={200} height={237} className="w-24 shrink-0 md:w-44" priority />
          </div>
        )}
      </div>

      {categories.length > 0 && <Section title="Categories" href="/categories" className="mt-8"><CategoryTiles categories={categories} /></Section>}

      {latest.total === 0 && (
        <Section title="Products"><EmptyState title="No products listed yet">Check back soon, or ask us what is on the way.</EmptyState></Section>
      )}

      {available.total > 0 && <Section title="Available now" href="/shop?availability=available"><ProductGrid products={available.products} /></Section>}

      {preorders.total > 0 && (
        <div className="mt-12 bg-muted py-8">
          <Section title="Pre-order" href="/shop?availability=preorder" className="mt-0">
            <p className="-mt-2 mb-4 text-sm text-muted-foreground">Usually ready in an estimated 5–14 days. Delivery or pickup is arranged after that.</p>
            <Rail products={preorders.products} />
          </Section>
        </div>
      )}

      {featured.total > 0 && (
        <Section title="Featured" href="/shop?featured=1">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
            {featured.products.map((p, i) => <li key={p.id} className={i === 0 ? "col-span-2 md:col-span-1" : undefined}><ProductCard product={p} /></li>)}
          </ul>
        </Section>
      )}

      {latest.total > 0 && <Section title="New arrivals" href="/shop"><Rail products={latest.products} /></Section>}

      {offers.total > 0 && (
        <div className="mt-12 bg-tangerine/20 py-8">
          <Section title="Special offers" href="/shop?offers=1" className="mt-0"><ProductGrid products={offers.products} /></Section>
        </div>
      )}

      <Section title="Why shop with Buyyst?">
        <ul className="grid gap-px overflow-hidden rounded-card border bg-border md:grid-cols-3">
          {REASONS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="bg-surface p-6">
              <span className="grid size-11 place-items-center rounded-full bg-lime text-forest"><Icon aria-hidden className="size-5" /></span>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Delivery across Ghana">
        <div className="grid gap-6 rounded-card bg-ice p-6 text-forest md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <ul className="space-y-3 text-sm md:text-base">
            <li className="flex gap-3"><Truck aria-hidden className="size-5 shrink-0" />Nationwide delivery, arranged with you by phone.</li>
            <li className="flex gap-3"><MapPin aria-hidden className="size-5 shrink-0" />Collect from a pickup point where one is listed.</li>
          </ul>
          <Button asChild><Link href="/info/delivery">Delivery and pickup</Link></Button>
        </div>
      </Section>

      <Section title="Need help?">
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/faq" className="rounded-card border bg-surface p-6"><h3 className="font-bold">Frequently asked questions</h3><p className="mt-1 text-sm text-muted-foreground">Orders, pre-orders, delivery and payments.</p></Link>
          <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-card bg-forest p-6 text-lace">
            <MessageCircle aria-hidden className="size-8 shrink-0 text-lime" />
            <span><span className="block font-display font-bold">Chat on WhatsApp</span><span className="text-sm">Ask about a product or an order.</span></span>
          </a>
        </div>
      </Section>
    </>
  );
}
