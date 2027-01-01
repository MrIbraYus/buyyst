import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import { HoverImage } from "@/components/storefront/hover-image";
import { Badge } from "@/components/ui/badge";
import { AVAILABILITY_LABEL, availabilityOf, priceOf } from "@/features/catalogue/product";
import type { ProductCardData } from "@/features/catalogue/queries";
import { cedis } from "@/lib/format";
import { cn } from "@/lib/utils";

const GRID = "(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw";

/** `sizes` says how wide the picture is drawn, so no bigger one is downloaded; `eager` is for those seen at once. */
export function ProductCard({ product, sizes = GRID, eager }: { product: ProductCardData; sizes?: string; eager?: boolean }) {
  const availability = availabilityOf(product, product.product_variants);
  const prices = product.product_variants.filter((v) => v.is_active).map((v) => priceOf(product, v).now);
  const base = priceOf(product);
  const lowest = prices.length ? Math.min(...prices) : base.now;
  const varies = prices.some((p) => p !== lowest);
  const image = product.product_images[0];

  return (
    <Link href={`/product/${product.slug}`} className="group relative block">
      <div className="relative aspect-square overflow-hidden rounded-card bg-muted transition-transform duration-150 ease-brand group-active:scale-[0.98]">
        {image
          ? <Image src={image.url} alt={image.alt || product.name} fill sizes={sizes} loading={eager ? "eager" : undefined}
              className={cn("object-cover transition-transform duration-500 ease-brand group-hover:scale-105 group-focus-visible:scale-105", availability === "out_of_stock" && "opacity-60")} />
          : <Package aria-hidden className="absolute inset-0 m-auto size-10 text-muted-foreground" />}
        {product.product_images[1] && <HoverImage url={product.product_images[1].url} sizes={sizes} />}
        <Badge variant={availability === "out_of_stock" ? "neutral" : availability} className="absolute top-2 left-2">{AVAILABILITY_LABEL[availability]}</Badge>
      </div>
      <h3 className="mt-3 line-clamp-2 font-sans text-sm font-medium tracking-normal">{product.name}</h3>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 font-display font-bold text-heading">
        {varies && <span className="text-xs font-medium text-muted-foreground">From</span>}
        {cedis(lowest)}
        {!varies && base.was && <s className="text-xs font-medium text-muted-foreground"><span className="sr-only">Was </span>{cedis(base.was)}</s>}
      </p>
      {product.delivery_badge && <Badge variant="available" className="mt-1">{product.delivery_badge}</Badge>}
    </Link>
  );
}

/** `phone` is how many a phone shows, so that a long page stays short; "See all" leads to the rest. */
export function ProductGrid({ products, eager = 0, phone }: { products: ProductCardData[]; eager?: number; phone?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => <li key={p.id} className={phone && i >= phone ? "max-sm:hidden" : undefined}><ProductCard product={p} eager={i < eager} /></li>)}
    </ul>
  );
}
