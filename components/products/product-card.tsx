import { ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AVAILABILITY_LABEL } from "@/features/catalogue/availability";
import type { ProductSummary } from "@/features/catalogue/queries";
import { discountPercent, formatMoney } from "@/lib/utilities/money";

export function ProductCard({ product }: { product: ProductSummary }) {
  const off = discountPercent(product.priceMinor, product.compareAtMinor);
  return (
    <Link href={`/product/${product.slug}`} className="group grid content-start gap-2">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-muted">
        {product.image ? (
          <Image src={product.image} alt={product.alt} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-cover transition duration-500 ease-brand group-hover:scale-105" />
        ) : (
          <span className="grid h-full place-content-center text-muted-foreground"><ImageOff aria-label="No image yet" className="size-6" /></span>
        )}
        {off && <span className="absolute left-2 top-2 rounded-full bg-tangerine px-2 py-1 text-xs font-bold text-forest">-{off}%</span>}
        <span className="absolute bottom-2 left-2 rounded-full bg-surface px-2 py-1 text-xs font-semibold">{AVAILABILITY_LABEL[product.availability]}</span>
      </div>
      <h3 className="line-clamp-2 font-sans text-sm font-medium">{product.title}</h3>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-bold">{formatMoney(product.priceMinor)}</span>
        {off && <s className="text-xs text-muted-foreground">{formatMoney(product.compareAtMinor!)}</s>}
      </p>
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
    </ul>
  );
}
