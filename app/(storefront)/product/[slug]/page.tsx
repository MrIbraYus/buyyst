import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeliveryEstimator } from "@/components/storefront/delivery-estimator";
import { ProductGrid } from "@/components/storefront/product-card";
import { ProductView } from "@/components/storefront/product-view";
import { Badge } from "@/components/ui/badge";
import { wishlist } from "@/features/cart/queries";
import { Section } from "@/components/storefront/section";
import { availabilityOf, priceOf } from "@/features/catalogue/product";
import { getBusiness, getFulfilment, getProduct, listProducts } from "@/features/catalogue/queries";
import { getSession } from "@/lib/auth";
import { siteUrl } from "@/lib/env";
import { day } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found" };
  const description = product.short_description || product.description.slice(0, 160);
  const images = product.product_images.slice(0, 1).map((i) => i.url);
  return { title: product.name, description, alternates: { canonical: `/product/${product.slug}` }, openGraph: { title: product.name, description, images } };
}

/** "<" is escaped so that product text cannot close the script tag. */
const jsonLd = (data: object) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const category = product.category;
  const [contact, related, { zones, rates }] = await Promise.all([getBusiness(), category ? listProducts({ category: category.slug }, 5) : null, getFulfilment()]);
  const session = await getSession();
  const wished = session ? (await wishlist(session.db, session.user.id)).includes(product.id) : false;
  const others = related?.products.filter((p) => p.id !== product.id).slice(0, 4) ?? [];
  const ready = product.ready_from
    ? product.ready_to && product.ready_to !== product.ready_from ? `Expected to be ready ${day(product.ready_from)} to ${day(product.ready_to)}.` : `Expected to be ready ${day(product.ready_from)}.`
    : null;
  const availability = availabilityOf(product, product.product_variants);
  const schema = { available: "InStock", preorder: "PreOrder", out_of_stock: "OutOfStock" }[availability];

  return (
    <div className="mx-auto max-w-6xl pt-4">
      {jsonLd({ "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.short_description || product.description,
        image: product.product_images.map((i) => i.url), sku: product.product_variants[0]?.sku,
        offers: { "@type": "Offer", priceCurrency: "GHS", price: (priceOf(product).now / 100).toFixed(2), availability: `https://schema.org/${schema}` } })}
      {jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Shop", item: `${siteUrl()}/shop` },
        ...(category ? [{ "@type": "ListItem", position: 2, name: category.name, item: `${siteUrl()}/shop?category=${category.slug}` }] : []),
        { "@type": "ListItem", position: category ? 3 : 2, name: product.name },
      ] })}

      <nav aria-label="Breadcrumb" className="mb-4 px-4 text-sm text-muted-foreground">
        <Link href="/shop" className="underline-offset-4 hover:underline">Shop</Link>
        {category && <> / <Link href={`/shop?category=${category.slug}`} className="underline-offset-4 hover:underline">{category.name}</Link></>}
      </nav>
      <div className="px-4">
        <ProductView key={product.id} product={product} images={product.product_images} variants={product.product_variants} ready={ready} whatsapp={contact.whatsapp} wished={wished} />
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {product.description && <section><h2 className="text-lg font-bold">Description</h2><p className="mt-2 whitespace-pre-line text-muted-foreground">{product.description}</p></section>}
          <section>
            <h2 className="text-lg font-bold">Delivery and pickup</h2>
            <p className="mt-2 text-muted-foreground">{product.delivery_type === "pickup_only" ? "Collected from a pickup point. This item is not delivered." : "Delivery across Ghana, or collection from a listed pickup point. We call you to arrange it."}</p>
            {product.delivery_badge && <Badge variant="available" className="mt-2">{product.delivery_badge}</Badge>}
            {zones.length > 0 && product.delivery_type !== "pickup_only"
              ? <DeliveryEstimator areas={zones} rates={rates} line={{ type: product.delivery_type, minimum: product.delivery_min_minor }} />
              : <Link href="/info/delivery" className="mt-2 inline-block py-2 font-semibold underline">Fees and pickup points</Link>}
          </section>
        </div>
      </div>
      {others.length > 0 && <Section title="You may also like"><ProductGrid products={others} /></Section>}
    </div>
  );
}
