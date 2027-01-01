import "server-only";
import { cache } from "react";
import { INFO_PAGES, UPDATED } from "@/features/content/pages";
import { applyText, type PolicyText } from "@/features/content/text";
import { publicBusiness, type BusinessSettings } from "@/lib/business";
import { deliveryBadge, FREE_GROUP, isOtherArea, type DeliveryRates } from "@/lib/delivery";
import type { Firestore } from "firebase-admin/firestore";
import { cacheByMark, catalogueMark, changedSince, newMark, readMark, savedCopy, stockMark } from "@/lib/catalogue-cache";
import { rows } from "@/lib/db";
import { firebase } from "@/lib/firebase";
import { day } from "@/lib/format";
import type { Banner, Category, Faq, Pickup, Product, Zone } from "@/lib/types";
import type { ShopParams } from "./params";
import { priceOf } from "./product";

export const PAGE_SIZE = 24;

/** The product as shoppers may see it: how many are free to buy, not how many are in the storeroom. */
const forShop = (p: Product, freeAreas: boolean) => ({
  ...p,
  delivery_badge: deliveryBadge(p.delivery_type, freeAreas),
  product_images: [...p.product_images].sort((a, b) => a.position - b.position),
  product_variants: [...p.product_variants].sort((a, b) => a.position - b.position)
    .map(({ stock_on_hand, stock_reserved, low_stock_at, ...v }) => { void low_stock_at; return { ...v, stock_available: stock_on_hand - stock_reserved }; }),
});
export type ProductCardData = ReturnType<typeof forShop>;

const CHECK = process.env.NODE_ENV === "test" ? 0 : 60_000;
const KEEP = process.env.NODE_ENV === "test" ? 0 : 60 * 60_000;
const held = globalThis as unknown as { shopCache?: ReturnType<typeof cacheByMark> };
const cached = () => (held.shopCache ??= cacheByMark(async () => {
  const fb = firebase();
  return fb ? readMark(fb.db) : "";
}, CHECK, KEEP));

/** Keeps a read until something changes, so that moving between pages does not fetch the whole catalogue again. */
const remember = <T>(key: string, read: (mark: string) => Promise<T>) => cached().read(key, read);

/** As `remember`, and also saved as one copy that a newly started server reads in place of every document. */
const kept = <T>(db: Firestore, key: string, build: () => Promise<T>, patch?: (old: T, since: string) => Promise<T>) =>
  remember(key, (mark) => savedCopy(db, key, mark, build, patch));

/** Drops what this server holds, after a change that has already left its own mark. */
export const rereadShop = () => held.shopCache?.clear();

/** Called after anything staff change that shoppers see. */
export async function forgetCatalogue() {
  held.shopCache?.clear();
  const fb = firebase();
  // Tells other running copies of the shop. If it cannot be written, they still catch up within the hour.
  if (fb) await catalogueMark(fb.db).set(newMark()).catch((error) => console.error("Catalogue mark not saved", error));
}

/** Called after staff change products but delete none: only those are read again. */
export async function productsChanged() {
  held.shopCache?.clear();
  const fb = firebase();
  if (fb) await catalogueMark(fb.db).set(stockMark(), { merge: true }).catch((error) => console.error("Catalogue mark not saved", error));
}

/** Delivery areas, pickup points and rates, as stored. */
export const readPlaces = (db: Firestore) => Promise.all([rows<Zone>(db.collection("delivery_zones")), rows<Pickup>(db.collection("pickup_locations")),
  db.collection("settings").doc("delivery").get().then((s) => (s.data() ?? {}) as DeliveryRates)]);

/** Right for a single shop's catalogue; a very large one would need a search service. */
const savedProducts = (db: Firestore) => kept<Product[]>(db, "products",
  () => rows<Product>(db.collection("products").where("status", "==", "published")),
  (old, since) => changedSince(db, "products", old, since, (p) => p.status === "published"));

const published = cache(async () => {
  const fb = firebase();
  if (!fb) return [];
  const [products, { zones }] = await Promise.all([savedProducts(fb.db), getFulfilment()]);
  const freeAreas = zones.some((z) => z.free_zone === FREE_GROUP);
  return products.map((p) => forShop(p, freeAreas));
});

const allCategories = cache(async () => {
  const fb = firebase();
  return fb ? kept(fb.db, "categories", async () => (await rows<Category>(fb.db.collection("categories"))).filter((c) => c.is_active && !c.archived_at)) : [];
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
  return (await kept(fb.db, "banners", () => rows<Banner>(fb.db.collection("banners"))))
    .filter((b) => b.is_active && (!b.starts_at || b.starts_at <= now) && (!b.ends_at || b.ends_at > now))
    .sort((a, b) => a.position - b.position);
}

export const getProduct = cache(async (slug: string) => {
  const product = (await published()).find((p) => p.slug === slug);
  if (!product) return null;
  const category = (await allCategories()).find((c) => c.id === product.category_id);
  return { ...product, category: category ? { name: category.name, slug: category.slug } : null };
});

export const getBusiness = cache(async () => {
  const fb = firebase();
  if (!fb) return publicBusiness();
  // The header and footer need these on every page, so a database fault falls back to the built-in details instead of breaking the whole site.
  return publicBusiness(await remember("business", async () => (await fb.db.collection("settings").doc("business").get()).data() as Partial<BusinessSettings> | undefined)
    .catch((error) => { console.error("Business settings not read", error.message); return undefined; }));
});

/** An information page, with any wording staff have saved laid over the built-in one. */
export const getInfoPage = cache(async (slug: string) => {
  if (!Object.hasOwn(INFO_PAGES, slug)) return undefined;
  const fb = firebase();
  const saved = fb && await remember(`policy:${slug}`, async () => (await fb.db.collection("policies").doc(slug).get()).data() as (PolicyText & { updated_at: string }) | undefined);
  return saved ? { ...applyText(INFO_PAGES[slug], saved), updated: day(saved.updated_at) } : { ...INFO_PAGES[slug], updated: UPDATED };
});

export async function getFulfilment() {
  const fb = firebase();
  if (!fb) return { zones: [], pickups: [], rates: {} as DeliveryRates };
  const [zones, pickups, rates] = await kept(fb.db, "fulfilment", () => readPlaces(fb.db));
  // "Other area" entries close their region's list.
  const last = (z: Zone) => Number(isOtherArea(z.name));
  return {
    rates,
    zones: zones.filter((z) => z.is_active).sort((a, b) => a.region.localeCompare(b.region) || last(a) - last(b) || a.name.localeCompare(b.name)),
    pickups: pickups.filter((p) => p.is_active).sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function listFaqs() {
  const fb = firebase();
  if (!fb) return [];
  return (await kept(fb.db, "faqs", () => rows<Faq>(fb.db.collection("faqs").where("is_published", "==", true)))).sort((a, b) => a.position - b.position);
}

export async function listProductsByIds(ids: string[]) {
  const all = await published();
  return ids.map((id) => all.find((p) => p.id === id)).filter((p): p is ProductCardData => !!p);
}
