import "server-only";
import { serverClient } from "@/lib/supabase/server";
import { summariseAvailability, type Availability } from "./availability";

export type Category = { id: string; slug: string; name: string; description: string | null; image_url: string | null; parent_id: string | null };
export type ProductSummary = { id: string; slug: string; title: string; image: string | null; alt: string; priceMinor: number; compareAtMinor: number | null; availability: Availability };
export type Banner = { id: string; title: string; description: string | null; alt: string; desktop_image_url: string; mobile_image_url: string | null; href: string; interval_ms: number };
export type Section = { type: string; heading: string | null };
export type Listing<T> = { items: T[]; total: number; failed: boolean };

export const PAGE_SIZE = 24;
const PRODUCT_FIELDS = "id,slug,title,product_variants(price_minor,compare_at_minor,availability),product_images(url,alt,sort_order)";

type ProductRow = {
  id: string; slug: string; title: string;
  product_variants: { price_minor: number; compare_at_minor: number | null; availability: Availability }[];
  product_images: { url: string; alt: string; sort_order: number }[];
};

export function toSummary(row: ProductRow): ProductSummary | null {
  const cheapest = [...row.product_variants].sort((a, b) => a.price_minor - b.price_minor)[0];
  if (!cheapest) return null; // Never show a product without a real price.
  const image = [...row.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
  return {
    id: row.id, slug: row.slug, title: row.title,
    image: image?.url ?? null, alt: image?.alt || row.title,
    priceMinor: cheapest.price_minor, compareAtMinor: cheapest.compare_at_minor,
    availability: summariseAvailability(row.product_variants.map((v) => v.availability)),
  };
}

const EMPTY = { items: [], total: 0, failed: false };

export async function listProducts({ q, categoryId, page = 1, limit = PAGE_SIZE }: { q?: string; categoryId?: string; page?: number; limit?: number } = {}): Promise<Listing<ProductSummary>> {
  const supabase = await serverClient();
  if (!supabase) return EMPTY;
  const fields = categoryId ? `${PRODUCT_FIELDS},product_categories!inner(category_id)` : PRODUCT_FIELDS;
  let query = supabase.from("products").select(fields, { count: "exact" }).eq("status", "published");
  if (categoryId) query = query.eq("product_categories.category_id", categoryId);
  if (q) query = query.textSearch("search_vector", q, { type: "websearch", config: "english" });
  const from = (page - 1) * limit;
  const { data, count, error } = await query.order("published_at", { ascending: false, nullsFirst: false }).range(from, from + limit - 1);
  if (error) {
    console.error("listProducts failed", error.message);
    return { ...EMPTY, failed: true };
  }
  const items = (data as unknown as ProductRow[]).map(toSummary).filter((p) => p !== null);
  return { items, total: count ?? items.length, failed: false };
}

export async function listCategories(): Promise<Category[]> {
  const supabase = await serverClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("categories").select("id,slug,name,description,image_url,parent_id").eq("is_visible", true).order("sort_order");
  if (error) console.error("listCategories failed", error.message);
  return (data as Category[] | null) ?? [];
}

export async function listBanners(): Promise<Banner[]> {
  const supabase = await serverClient();
  if (!supabase) return [];
  const { data } = await supabase.from("banners").select("id,title,description,alt,desktop_image_url,mobile_image_url,href,interval_ms")
    .eq("placement", "home_primary").eq("is_visible", true).order("sort_order");
  return (data as Banner[] | null) ?? [];
}

export async function listCollections() {
  const supabase = await serverClient();
  if (!supabase) return [];
  const { data } = await supabase.from("collections").select("id,slug,title,description").eq("is_published", true).order("sort_order").limit(4);
  return (data as { id: string; slug: string; title: string; description: string | null }[] | null) ?? [];
}

const DEFAULT_SECTIONS: Section[] = ["banners", "categories", "bento", "new-arrivals", "collections", "discover", "newsletter"]
  .map((type) => ({ type, heading: null }));

export async function listHomepageSections(): Promise<Section[]> {
  const supabase = await serverClient();
  if (!supabase) return DEFAULT_SECTIONS;
  const { data, error } = await supabase.from("homepage_sections").select("type,heading")
    .eq("status", "published").eq("is_visible", true).order("sort_order");
  return error ? DEFAULT_SECTIONS : (data as Section[]);
}
