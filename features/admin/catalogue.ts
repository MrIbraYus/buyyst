// Rules for changing the catalogue. Server actions check permission, then call these.
import type { Firestore } from "firebase-admin/firestore";
import type { z } from "zod";
import { adjustStock, audit, Refusal } from "@/features/orders/service";
import { rows } from "@/lib/db";
import type { Banner, Category, Order, Product, ProductImage, Variant } from "@/lib/types";
import { bannerSchema, categorySchema, newProductSchema, productSchema, slugify, variantSchema } from "./schemas";

const now = () => new Date().toISOString();
const refuse = (message: string): never => { throw new Refusal(message); };
const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 20);

async function readProduct(db: Firestore, id: string): Promise<Product> {
  const snap = await db.collection("products").doc(id).get();
  return snap.exists ? { ...(snap.data() as Product), id } : refuse("product not found");
}

/** Creates (id null) or updates a product. Stock is not touched here. */
export async function saveProduct(db: Firestore, actorId: string, id: string | null, values: z.output<typeof productSchema>) {
  const ref = id ? db.collection("products").doc(id) : db.collection("products").doc(newId());
  const slug = values.slug || slugify(values.name);
  await db.runTransaction(async (tx) => {
    const taken = await tx.get(db.collection("products").where("slug", "==", slug));
    const current = id ? await tx.get(ref) : null;
    if (taken.docs.some((d) => d.id !== ref.id)) refuse("another product already uses that web address");
    const data = { ...values, slug, price_minor: values.price_minor!, updated_at: now() };
    if (current) {
      if (!current.exists) refuse("product not found");
      tx.update(ref, data);
    } else {
      // Every product has at least one variant; one without options has {}.
      const variant: Variant = { id: `${ref.id}_${newId().slice(0, 8)}`, sku: slug.toUpperCase().slice(0, 50), options: {}, price_minor: null, sale_price_minor: null, stock_on_hand: 0, stock_reserved: 0, low_stock_at: 3, is_active: true, position: 0 };
      tx.create(ref, { ...data, product_images: [], product_variants: [variant], created_at: now() });
    }
  });
  await audit(db, actorId, id ? "product.update" : "product.create", "product", ref.id, { name: values.name, status: values.status, price: values.price_minor });
  return ref.id;
}

/** A new product in one step: its category, pictures and opening stock. */
export async function createProduct(db: Firestore, actorId: string, input: z.output<typeof newProductSchema>) {
  let categoryId: string | null = input.category_id || null;
  if (input.new_category) {
    const same = (await rows<Category>(db.collection("categories"))).find((c) => c.slug === slugify(input.new_category));
    categoryId = same?.id ?? await saveCategory(db, actorId, null, { name: input.new_category, slug: "", is_active: true, icon_url: "", image_url: "" });
  }
  const taken = new Set((await rows<Product>(db.collection("products"))).map((p) => p.slug));
  const base = slugify(input.name).slice(0, 70);
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

  const id = await saveProduct(db, actorId, null, {
    name: input.name, slug, category_id: categoryId, short_description: "", description: input.description,
    price_minor: input.price_minor, sale_price_minor: input.sale_price_minor, availability: input.availability,
    delivery_type: input.delivery_type, delivery_min_minor: input.delivery_min_minor,
    ready_from: input.availability === "preorder" ? input.ready_from : null, ready_to: input.availability === "preorder" ? input.ready_to : null,
    is_featured: input.is_featured, status: input.publish ? "published" : "draft",
  });
  for (const image of input.images) await addImage(db, id, image.url, image.publicId);
  if (input.availability === "available" && input.quantity > 0) {
    await adjustStock(db, actorId, (await readProduct(db, id)).product_variants[0].id, input.quantity, "Opening stock");
  }
  return id;
}

/** One transaction per product, so that stock changes made meanwhile are never overwritten. */
async function change(db: Firestore, id: string, edit: (product: Product) => Partial<Product>) {
  const ref = db.collection("products").doc(id);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) refuse("product not found");
    tx.update(ref, { ...edit({ ...(snap.data() as Product), id }), updated_at: now() });
  });
}

export async function saveVariant(db: Firestore, actorId: string, productId: string, variantId: string | null, values: z.output<typeof variantSchema>) {
  await change(db, productId, (product) => {
    const list = product.product_variants;
    const same = (a: Record<string, string>, b: Record<string, string>) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
    if (list.some((v) => v.id !== variantId && (v.sku.toLowerCase() === values.sku.toLowerCase() || same(v.options, values.options)))) {
      refuse("another variant of this product has the same stock code or options");
    }
    if (variantId) {
      const v = list.find((x) => x.id === variantId) ?? refuse("variant not found");
      Object.assign(v, values);
    } else {
      if (list.length >= 50) refuse("a product can have at most 50 variants");
      list.push({ ...values, id: `${productId}_${newId().slice(0, 8)}`, stock_on_hand: 0, stock_reserved: 0, position: list.length });
    }
    return { product_variants: list };
  });
  await audit(db, actorId, "product.variant", "product", productId, { sku: values.sku });
}

const numbered = (images: ProductImage[]) => images.map((image, position) => ({ ...image, position }));

export async function addImage(db: Firestore, productId: string, url: string, publicId: string) {
  await change(db, productId, (p) => {
    if (p.product_images.length >= 10) refuse("a product can have at most 10 images");
    return { product_images: numbered([...p.product_images, { id: newId(), url, public_id: publicId, alt: p.name, position: 0 }]) };
  });
}

/** "up" and "down" reorder; "remove" takes it off the product. The file is kept, because past orders may show it. */
export async function editImage(db: Firestore, productId: string, imageId: string, edit: "up" | "down" | "remove") {
  await change(db, productId, (p) => {
    const images = [...p.product_images].sort((a, b) => a.position - b.position);
    const at = images.findIndex((i) => i.id === imageId);
    if (at < 0) return {};
    const [image] = images.splice(at, 1);
    if (edit !== "remove") images.splice(Math.max(0, edit === "up" ? at - 1 : at + 1), 0, image);
    return { product_images: numbered(images) };
  });
}

export const BULK = { publish: "Publish", unpublish: "Unpublish", feature: "Add to featured", unfeature: "Remove from featured", archive: "Archive", delivery_standard: "Delivery: standard", delivery_free_kumasi: "Delivery: free in Kumasi", delivery_free_nationwide: "Delivery: free nationwide", delivery_custom: "Delivery: custom fee", delivery_pickup_only: "Delivery: pickup only" } as const;
export type Bulk = keyof typeof BULK;

export async function bulkProducts(db: Firestore, actorId: string, ids: string[], action: Bulk, minimum: number | null = null) {
  if (action === "delivery_custom" && !(minimum && minimum > 0)) refuse("enter the minimum delivery fee");
  let skipped = 0;
  for (const id of ids.slice(0, 100)) {
    await change(db, id, (p) => {
      if (action === "publish") {
        if (!p.category_id) { skipped++; return {}; }
        return { status: "published" };
      }
      if (action === "unpublish") return p.status === "published" ? { status: "draft" } : {};
      if (action === "archive") return { status: "archived", is_featured: false };
      if (action.startsWith("delivery_")) {
        const type = action.slice("delivery_".length) as Product["delivery_type"];
        return { delivery_type: type, delivery_min_minor: type === "custom" ? minimum : null };
      }
      return { is_featured: action === "feature" };
    });
  }
  await audit(db, actorId, `product.${action}`, "product", ids.join(","), { skipped });
  return skipped;
}

/** A product nobody has ordered is erased. One that has been ordered is archived, so that order records stay whole. */
export async function removeProduct(db: Firestore, actorId: string, id: string) {
  const product = await readProduct(db, id);
  const ordered = (await rows<Order>(db.collection("orders"))).some((o) => o.order_items.some((i) => i.product_id === id));
  if (ordered) await change(db, id, () => ({ status: "archived", is_featured: false }));
  else await db.collection("products").doc(id).delete();
  await audit(db, actorId, ordered ? "product.archive" : "product.delete", "product", id, { name: product.name });
  return { archived: ordered, files: ordered ? [] : product.product_images.map((i) => i.public_id) };
}

export async function saveCategory(db: Firestore, actorId: string, id: string | null, values: z.output<typeof categorySchema>) {
  const all = await rows<Category>(db.collection("categories"));
  const slug = values.slug || slugify(values.name);
  if (all.some((c) => c.id !== id && c.slug === slug)) refuse("another category already uses that web address");
  const data = { ...values, slug, icon_url: values.icon_url || null, image_url: values.image_url || null };
  const ref = id ? db.collection("categories").doc(id) : db.collection("categories").doc(newId());
  if (id) await ref.update(data);
  else await ref.set({ ...data, position: Math.max(0, ...all.map((c) => c.position)) + 1, archived_at: null });
  await audit(db, actorId, id ? "category.update" : "category.create", "category", ref.id, { name: values.name });
  return ref.id;
}

export async function archiveCategory(db: Firestore, actorId: string, id: string, archived: boolean) {
  await db.collection("categories").doc(id).update({ archived_at: archived ? now() : null });
  await audit(db, actorId, archived ? "category.archive" : "category.restore", "category", id);
}

/** Moves one step and renumbers, so positions never collide. */
export async function move(db: Firestore, collection: "categories" | "banners", id: string, direction: "up" | "down") {
  const all = (await rows<Category | Banner>(db.collection(collection))).sort((a, b) => a.position - b.position);
  const at = all.findIndex((x) => x.id === id);
  if (at < 0) return;
  const [item] = all.splice(at, 1);
  all.splice(Math.max(0, direction === "up" ? at - 1 : at + 1), 0, item);
  const batch = db.batch();
  all.forEach((x, i) => batch.update(db.collection(collection).doc(x.id), { position: i + 1 }));
  await batch.commit();
}

export async function saveBanner(db: Firestore, actorId: string, id: string | null, values: z.output<typeof bannerSchema>) {
  // Phones show the desktop picture when no separate one is given.
  const data = { ...values, mobile_image_url: values.mobile_image_url || values.desktop_image_url, mobile_public_id: values.mobile_public_id || values.desktop_public_id };
  const ref = id ? db.collection("banners").doc(id) : db.collection("banners").doc(newId());
  if (id) await ref.update(data);
  else await ref.set({ ...data, position: Math.max(0, ...(await rows<Banner>(db.collection("banners"))).map((b) => b.position)) + 1 });
  await audit(db, actorId, id ? "banner.update" : "banner.create", "banner", ref.id, { title: values.title });
}

/** Returns the uploaded files that no other banner uses, so that they can be deleted. */
export async function deleteBanner(db: Firestore, actorId: string, id: string) {
  const all = await rows<Banner>(db.collection("banners"));
  const banner = all.find((b) => b.id === id) ?? refuse("banner not found");
  await db.collection("banners").doc(id).delete();
  await audit(db, actorId, "banner.delete", "banner", id, { title: banner.title });
  const used = new Set(all.filter((b) => b.id !== id).flatMap((b) => [b.desktop_public_id, b.mobile_public_id]));
  return [...new Set([banner.desktop_public_id, banner.mobile_public_id])].filter((p) => p && !used.has(p));
}

/** Shows or hides many delivery areas or pickup points together. */
export async function showPlaces(db: Firestore, collection: "delivery_zones" | "pickup_locations", ids: string[], shown: boolean) {
  const updated_at = new Date().toISOString();
  // Firestore takes at most 500 writes in one batch.
  for (let from = 0; from < ids.length; from += 500) {
    const batch = db.batch();
    for (const id of ids.slice(from, from + 500)) batch.update(db.collection(collection).doc(id), { is_active: shown, updated_at });
    await batch.commit();
  }
}
