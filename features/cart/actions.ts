"use server";
import { z } from "zod";
import { toSummary, type ProductSummary } from "@/features/catalogue/queries";
import { serverClient } from "@/lib/supabase/server";
import type { PricedLine } from "./totals";

const ids = z.array(z.uuid()).max(100);

/** Current prices and availability, straight from the database. The client never supplies them. */
export async function priceCart(variantIds: string[]): Promise<PricedLine[] | null> {
  const parsed = ids.safeParse(variantIds);
  const supabase = await serverClient();
  if (!parsed.success || !supabase) return null;
  const { data, error } = await supabase.from("product_variants")
    .select("id,colour,size,price_minor,availability,products!inner(slug,title,status,product_images(url,sort_order))")
    .in("id", parsed.data).eq("is_active", true).eq("products.status", "published");
  if (error) return null;
  type Row = { id: string; colour: string | null; size: string | null; price_minor: number; availability: PricedLine["availability"]; products: { slug: string; title: string; product_images: { url: string; sort_order: number }[] } };
  return (data as unknown as Row[]).map((v) => ({
    variantId: v.id, slug: v.products.slug, title: v.products.title, label: [v.colour, v.size].filter(Boolean).join(" · "),
    image: [...v.products.product_images].sort((a, b) => a.sort_order - b.sort_order)[0]?.url ?? null,
    unitMinor: v.price_minor, availability: v.availability,
  }));
}

export async function productsByIds(productIds: string[]): Promise<ProductSummary[] | null> {
  const parsed = ids.safeParse(productIds);
  const supabase = await serverClient();
  if (!parsed.success || !supabase) return null;
  const { data, error } = await supabase.from("products")
    .select("id,slug,title,product_variants(price_minor,compare_at_minor,availability),product_images(url,alt,sort_order)")
    .in("id", parsed.data).eq("status", "published");
  if (error) return null;
  return (data as unknown as Parameters<typeof toSummary>[0][]).map(toSummary).filter((p) => p !== null);
}
