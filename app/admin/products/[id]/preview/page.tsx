import Image from "next/image";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/ui/data";
import { requirePermission } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";
import { formatMoney } from "@/lib/utilities/money";

export default async function ProductPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requirePermission("catalogue.manage", `/admin/products/${id}/preview`);
  const { data } = await supabase.from("products").select("*,product_images(url,alt,sort_order),product_variants(id,colour,size,price_minor,compare_at_minor,availability,expected_arrival_from,is_active)").eq("id", id).maybeSingle();
  if (!data) notFound();
  type Img = { url: string; alt: string; sort_order: number };
  type Variant = { id: string; colour: string | null; size: string | null; price_minor: number; compare_at_minor: number | null; availability: string; expected_arrival_from: string | null; is_active: boolean };
  const image = ((data.product_images ?? []) as Img[]).sort((a, b) => a.sort_order - b.sort_order)[0];
  const variants = ((data.product_variants ?? []) as Variant[]).filter((v) => v.is_active);
  return (
    <>
      <PageTitle title="Storefront preview" />
      <p className="text-sm text-muted-foreground">Only staff can see this. Status: {humanise(data.status)}.</p>
      <article className="grid max-w-3xl gap-4 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-card border bg-muted">
          {image && /^(\/(?![/\\])|https:\/\/res\.cloudinary\.com\/)/.test(image.url)
            ? <Image src={image.url} alt={image.alt} fill sizes="(min-width:768px) 24rem, 100vw" className="object-cover" />
            : <p className="absolute inset-0 grid place-items-center text-sm">No image yet</p>}
        </div>
        <div className="grid content-start gap-2">
          <h2 className="text-xl font-bold">{data.title}</h2>
          {data.short_description && <p>{data.short_description}</p>}
          <ul className="grid gap-2">
            {variants.map((v) => (
              <li key={v.id} className="rounded-card border p-3 text-sm">
                <strong>{[v.colour, v.size].filter(Boolean).join(" · ") || "Standard"}</strong><br />
                {formatMoney(v.price_minor)} {v.compare_at_minor && <s className="text-muted-foreground">{formatMoney(v.compare_at_minor)}</s>}<br />
                {humanise(v.availability)}{v.availability === "preorder" && v.expected_arrival_from ? ` · expected ${formatDate(v.expected_arrival_from)}` : ""}
              </li>
            ))}
          </ul>
          {!variants.length && <p className="text-sm">No variant is on sale.</p>}
          {data.description && <p className="text-sm whitespace-pre-line">{data.description}</p>}
        </div>
      </article>
    </>
  );
}
