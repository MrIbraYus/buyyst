import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PurchasePanel, type VariantOption } from "@/features/cart/purchase-panel";
import { serverClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ slug: string }> };
type Product = {
  id: string; title: string; description: string; specifications: Record<string, unknown>;
  product_images: { url: string; alt: string; sort_order: number }[];
  product_variants: VariantOption[];
};

async function load({ params }: Props) {
  const supabase = await serverClient();
  if (!supabase) return null;
  const { data } = await supabase.from("products")
    .select("id,title,description,specifications,product_images(url,alt,sort_order),product_variants(id,colour,size,price_minor,availability,expected_arrival_from,expected_arrival_to,preorder_message,preorder_terms)")
    .eq("slug", (await params).slug).eq("status", "published").maybeSingle();
  return data as Product | null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const product = await load(props);
  return product ? { title: product.title, description: product.description.slice(0, 160) || undefined } : {};
}

export default async function ProductPage(props: Props) {
  const product = await load(props);
  if (!product) notFound();
  const images = [...product.product_images].sort((a, b) => a.sort_order - b.sort_order);
  const specs = Object.entries(product.specifications ?? {});
  return (
    <article className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="grid min-w-0 content-start gap-2">
        <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto">
          {images.map((i, n) => (
            <div key={i.url} id={`photo-${n + 1}`} className="relative aspect-square w-full shrink-0 snap-start overflow-hidden rounded-card bg-muted">
              <Image src={i.url} alt={i.alt || product.title} fill sizes="(min-width: 768px) 50vw, 100vw" priority={n === 0} className="object-cover" />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <ul aria-label="Product photos" className="no-scrollbar flex gap-2 overflow-x-auto">
            {images.map((i, n) => (
              <li key={i.url} className="shrink-0">
                <a href={`#photo-${n + 1}`} aria-label={`Show photo ${n + 1}`} className="relative block size-16 overflow-hidden rounded-control border bg-muted">
                  <Image src={i.url} alt="" fill sizes="64px" className="object-cover" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="grid content-start gap-4">
        <h1 className="text-2xl font-bold">{product.title}</h1>
        <PurchasePanel productId={product.id} title={product.title} variants={product.product_variants} />
        <h2 className="text-lg font-bold">Description</h2>
        {product.description && <p className="whitespace-pre-line">{product.description}</p>}
        {specs.length > 0 && (
          <dl className="grid grid-cols-2 gap-1 text-sm">
            {specs.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd>{String(v)}</dd></div>)}
          </dl>
        )}
        <p className="text-sm"><Link href="/shipping" className="underline">Delivery &amp; Pickup</Link> · <Link href="/returns" className="underline">Returns</Link></p>
      </div>
    </article>
  );
}
