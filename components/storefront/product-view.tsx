"use client";
import Image from "next/image";
import { Check, Heart, MessageCircle, Minus, Package, Plus, Share2, ShoppingBag, ZoomIn, ZoomOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toggleWishlist } from "@/features/cart/actions";
import { addToCart } from "@/features/cart/store";
import { AVAILABILITY_LABEL, availabilityOf, priceOf, type Availability } from "@/features/catalogue/product";
import { cedis, whatsappLink } from "@/lib/format";
import { cn } from "@/lib/utils";

type Variant = { id: string; sku: string; options: unknown; price_minor: number | null; sale_price_minor: number | null; stock_available: number | null; is_active: boolean };
type Props = {
  wished: boolean;
  product: { id: string; slug: string; name: string; short_description: string; price_minor: number; sale_price_minor: number | null; availability: Availability };
  images: { id: string; url: string; alt: string }[];
  variants: Variant[];
  ready: string | null;
  whatsapp: string;
};

const label = (v: Variant) => Object.values((v.options ?? {}) as Record<string, string>).join(" · ");

export function ProductView({ product, images, variants, ready, whatsapp, wished }: Props) {
  const router = useRouter();
  const [added, setAdded] = useState<string>();
  const active = variants.filter((v) => v.is_active);
  const [variantId, setVariantId] = useState(active.find((v) => product.availability !== "available" || (v.stock_available ?? 0) > 0)?.id ?? active[0]?.id);
  const [imageIndex, setImageIndex] = useState(0);
  const [zoom, setZoom] = useState<string | null>(null);
  const [wanted, setWanted] = useState(1);
  const [copied, setCopied] = useState(false);

  const variant = active.find((v) => v.id === variantId);
  const availability = availabilityOf(product, variant ? [variant] : []);
  const price = priceOf(product, variant);
  const limit = availability === "available" ? Math.min(variant?.stock_available ?? 1, 99) : 99;
  const quantity = Math.min(wanted, Math.max(limit, 1));
  const image = images[imageIndex];
  const chosen = variant ? label(variant) : "";

  async function share() {
    const data = { title: product.name, url: window.location.href };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
    } catch { /* The visitor closed the share sheet. */ }
  }

  const ask = () => `Hello Buyyst, I'm interested in ${product.name}${chosen ? ` (${chosen})` : ""}${variant ? `, SKU ${variant.sku}` : ""}. Quantity: ${quantity}.`;

  return (
    <div className="grid gap-6 *:min-w-0 md:grid-cols-2 md:gap-10">
      <div>
        <button type="button" disabled={!image} aria-label={zoom ? "Zoom out" : "Zoom in"} aria-pressed={zoom !== null}
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            // A keyboard "click" has no position, so zoom to the middle.
            setZoom(zoom ? null : e.detail ? `${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%` : "50% 50%");
          }}
          className={cn("relative block aspect-square w-full overflow-hidden rounded-card bg-muted", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}>
          {image
            ? <Image src={image.url} alt={image.alt || product.name} fill priority sizes={zoom ? "1440px" : "(min-width: 768px) 540px, 100vw"}
                className="object-cover transition-transform duration-300 ease-brand" style={{ transformOrigin: zoom ?? "center", transform: zoom ? "scale(2.2)" : undefined }} />
            : <Package aria-hidden className="absolute inset-0 m-auto size-16 text-muted-foreground" />}
          {image && <span aria-hidden className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-surface/90">{zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}</span>}
        </button>
        {images.length > 1 && (
          <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <li key={img.id}>
                <button type="button" aria-label={`Show image ${i + 1}`} aria-current={i === imageIndex} onClick={() => { setImageIndex(i); setZoom(null); }}
                  className={cn("relative block size-16 overflow-hidden rounded-control border-2", i === imageIndex ? "border-primary" : "border-transparent")}>
                  <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <Badge variant={availability === "out_of_stock" ? "neutral" : availability}>{AVAILABILITY_LABEL[availability]}</Badge>
        <h1 className="mt-3 text-2xl font-bold text-heading md:text-3xl">{product.name}</h1>
        <p className="mt-2 flex items-baseline gap-3 font-display text-2xl font-bold">
          {cedis(price.now)}
          {price.was && <s className="text-base font-medium text-muted-foreground"><span className="sr-only">Was </span>{cedis(price.was)}</s>}
        </p>
        {product.short_description && <p className="mt-3 text-muted-foreground">{product.short_description}</p>}

        {availability === "available" && <p className="mt-3 text-sm font-semibold">{(variant?.stock_available ?? 0) <= 5 ? `Only ${variant?.stock_available} left` : "In stock"}</p>}
        {availability === "preorder" && (
          <p className="mt-3 rounded-control bg-tangerine/20 p-3 text-sm">
            <strong>{ready ?? "Usually ready in an estimated 5–14 days."}</strong> This is when the product should be ready, not the delivery date.
          </p>
        )}

        {active.length > 1 && (
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold">Choose an option</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {active.map((v) => (
                <label key={v.id} className="cursor-pointer">
                  <input type="radio" name="variant" className="peer sr-only" checked={v.id === variantId} onChange={() => { setVariantId(v.id); setWanted(1); }} />
                  <span className={cn("flex min-h-11 items-center rounded-full border border-input px-4 text-sm font-medium peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                    product.availability === "available" && (v.stock_available ?? 0) === 0 && "line-through opacity-60")}>{label(v) || v.sku}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {availability !== "out_of_stock" && (
          <div className="mt-5 flex items-center gap-3">
            <span className="text-sm font-semibold">Quantity</span>
            <Button type="button" variant="outline" size="icon" aria-label="Fewer" disabled={quantity <= 1} onClick={() => setWanted(quantity - 1)}><Minus /></Button>
            <output aria-live="polite" className="w-8 text-center font-bold">{quantity}</output>
            <Button type="button" variant="outline" size="icon" aria-label="More" disabled={quantity >= limit} onClick={() => setWanted(quantity + 1)}><Plus /></Button>
          </div>
        )}

        {availability !== "out_of_stock" && variant && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button type="button" size="lg" onClick={() => { addToCart(variant.id, quantity); setAdded(variant.id); }}>
              {added === variant.id ? <Check /> : <ShoppingBag />} {added === variant.id ? "Added to cart" : "Add to cart"}
            </Button>
            <Button type="button" variant="accent" size="lg" onClick={() => { addToCart(variant.id, quantity); router.push("/checkout"); }}>Buy now</Button>
          </div>
        )}
        <p role="status" className="sr-only">{added === variant?.id && added ? `${product.name} added to your cart` : ""}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          <form action={toggleWishlist}>
            <input type="hidden" name="product_id" value={product.id} />
            <input type="hidden" name="back" value={`/product/${product.slug}`} />
            <Button variant="outline" aria-pressed={wished}><Heart className={cn(wished && "fill-tangerine text-tangerine")} /> {wished ? "Saved" : "Save"}</Button>
          </form>
          <Button type="button" variant="outline" onClick={share}><Share2 /> {copied ? "Link copied" : "Share"}</Button>
          <Button asChild variant="ghost">
            <a href={whatsappLink(whatsapp, ask())} target="_blank" rel="noreferrer"><MessageCircle /> {availability === "out_of_stock" ? "Ask about restock" : "Ask on WhatsApp"}</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
