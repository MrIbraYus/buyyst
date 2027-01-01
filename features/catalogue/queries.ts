import "server-only";
import { cache } from "react";
import { BUSINESS } from "@/lib/business";
import { rows } from "@/lib/db";
import { firebase } from "@/lib/firebase";
import type { Banner, Category, Faq, Pickup, Product, Zone } from "@/lib/types";
import type { ShopParams } from "./params";
import { priceOf } from "./product";

export const PAGE_SIZE = 24;

/** The product as shoppers may see it: how many are free to buy, not how many are in the storeroom. */
const forShop = (p: Product) => ({
  ...p,
  product_images: [...p.product_images].sort((a, b) => a.position - b.position),
  product_variants: [...p.product_variants].sort((a, b) => a.position - b.position)
    .map(({ stock_on_hand, stock_reserved, low_stock_at, ...v }) => { void low_stock_at; return { ...v, stock_available: stock_on_hand - stock_reserved }; }),
});
export type ProductCardData = ReturnType<typeof forShop>;

const HOLD = process.env.NODE_ENV === "test" ? 0 : 30_000;
const held = globalThis as unknown as { catalogue?: Map<string, { at: number; value: Promise<unknown> }> };

/** Keeps a read for a short while, so that moving between pages does not fetch the whole catalogue again. */
function remember<T>(key: string, read: () => Promise<T>): Promise<T> {
  const store = (held.catalogue ??= new Map());
  const found = store.get(key);
  if (found && Date.now() - found.at < HOLD) return found.value as Promise<T>;
  const value = read();
  store.set(key, { at: Date.now(), value });
  value.catch(() => store.delete(key));
  return value;
}

/** Called after anything that changes what shoppers see. */
export const forgetCatalogue = () => held.catalogue?.clear();

/** Right for a single shop's catalogue; a very large one would need a search service. */
const published = cache(async () => {
  const fb = firebase();
  return fb ? remember("products", async () => (await rows<Product>(fb.db.collection("products").where("status", "==", "published"))).map(forShop)) : [];
});

const allCategories = cache(async () => {
  const fb = firebase();
  return fb ? remember("categories", async () => (await rows<Category>(fb.db.collection("categories"))).filter((c) => c.is_active && !c.archived_at)) : [];
});

export async function listProducts(params: Partial<ShopParams>, size = PAGE_SIZE) {
  let found = await published();
  if (params.q) { const q = params.q.toLowerCase(); found = found.filter((p) => p.name.toLowerCase().includes(q)); }
  if (params.category) {
    const category = (await allCategories()).find((c) => c.slug === params.category);
    found = found.filter((p) => !!category && p.category_id === category.id);
  }
  if (params.availability) found = found.filter((p) => p.availability === params.availability);
  if (params.offers) found = found.filter((p) => p.sale_price_minor !== null);
  if (params.featured) found = found.filter((p) => p.is_featured);
  const price = (p: Product | ProductCardData) => priceOf(p).now;
  if (params.min) found = found.filter((p) => price(p) >= Math.round(params.min! * 100));
  if (params.max) found = found.filter((p) => price(p) <= Math.round(params.max! * 100));
  const sort = params.sort ?? "newest";
  found = [...found].sort((a, b) =>
    (sort === "newest" ? b.created_at.localeCompare(a.created_at) : sort === "name" ? a.name.localeCompare(b.name) : (price(a) - price(b)) * (sort === "price_low" ? 1 : -1))
    || a.id.localeCompare(b.id));
  const from = ((params.page ?? 1) - 1) * size;
  return { products: found.slice(from, from + size), total: found.length };
}

export const listCategories = cache(async () => {
  const [categories, products] = await Promise.all([allCategories(), published()]);
  return [...categories].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name))
    .map((c) => ({ ...c, count: products.filter((p) => p.category_id === c.id).length }));
});

export async function listBanners() {
  const fb = firebase();
  if (!fb) return [];
  const now = new Date().toISOString();
  return (await remember("banners", () => rows<Banner>(fb.db.collection("banners"))))
    .filter((b) => b.is_active && (!b.starts_at || b.starts_at <= now) && (!b.ends_at || b.ends_at > now))
    .sort((a, b) => a.position - b.position);
}

export const getProduct = cache(async (slug: string) => {
  const product = (await published()).find((p) => p.slug === slug);
  if (!product) return null;
  const category = (await allCategories()).find((c) => c.id === product.category_id);
  return { ...product, category: category ? { name: category.name, slug: category.slug } : null };
});

type Contact = { phone: string; whatsapp: string; email?: string; coverage?: string };

export const getContact = cache(async (): Promise<Contact> => {
  const fallback: Contact = { phone: BUSINESS.phone, whatsapp: BUSINESS.whatsapp };
  const fb = firebase();
  if (!fb) return fallback;
  return { ...fallback, ...(await remember("contact", async () => (await fb.db.collection("settings").doc("contact").get()).data() as Partial<Contact> | undefined)) };
});

export async function getFulfilment() {
  const fb = firebase();
  if (!fb) return { zones: [], pickups: [] };
  const [zones, pickups] = await Promise.all([rows<Zone>(fb.db.collection("delivery_zones")), rows<Pickup>(fb.db.collection("pickup_locations"))]);
  return {
    zones: zones.filter((z) => z.is_active).sort((a, b) => a.region.localeCompare(b.region) || a.name.localeCompare(b.name)),
    pickups: pickups.filter((p) => p.is_active).sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function listFaqs() {
  const fb = firebase();
  if (!fb) return [];
  return (await rows<Faq>(fb.db.collection("faqs").where("is_published", "==", true))).sort((a, b) => a.topic.localeCompare(b.topic) || a.position - b.position);
}

export async function listProductsByIds(ids: string[]) {
  const all = await published();
  return ids.map((id) => all.find((p) => p.id === id)).filter((p): p is ProductCardData => !!p);
}
