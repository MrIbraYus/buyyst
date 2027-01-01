"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Result } from "@/features/auth/result";
import { forgetCatalogue, productsChanged, rereadShop } from "@/features/catalogue/queries";
import * as orders from "@/features/orders/service";
import { requirePermission } from "@/lib/auth";
import { destroyImage, ownImage, uploadTicket, type UploadTicket } from "@/lib/cloudinary";
import { rows } from "@/lib/db";
import { docId } from "@/lib/ids";
import type { Permission, Role } from "@/lib/roles";
import { ENUMS, type Pickup, type Zone } from "@/lib/types";
import * as catalogue from "./catalogue";
import { setRole } from "./users";
import { filterZones } from "./queries";
import { bannerSchema, categorySchema, faqSchema, newProductSchema, pickupSchema, productSchema, ratesSchema, variantSchema, zoneSchema } from "./schemas";

/** Shows a staff change straight away. */
async function fresh() {
  await forgetCatalogue();
  revalidatePath("/", "layout");
}

const invalid: Result = { ok: false, message: "Check what you entered and try again." };
const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

/** An order changes only stock and dates, which mark themselves: the rest of the shop's saved copy still holds. */
async function ordersFresh() {
  rereadShop();
  revalidatePath("/", "layout");
}

/** For products added or edited, none deleted: only those are read again. */
async function productsFresh() {
  await productsChanged();
  revalidatePath("/", "layout");
}

/** Runs a change and turns a refusal into words for the screen. */
async function attempt(work: () => Promise<string>, after = fresh): Promise<Result> {
  try {
    const message = await work();
    await after();
    return { ok: true, message };
  } catch (error) {
    if (error instanceof orders.Refusal) return { ok: false, message: sentence(error.message) };
    console.error("Staff action failed", error);
    return { ok: false, message: "That could not be saved. Please try again." };
  }
}

const firstError = (error: z.ZodError): Result => ({ ok: false, message: error.issues[0]?.message ?? invalid.message });

const staff = (permission: Permission, page: string) => requirePermission(permission, page);
const fields = (form: FormData) => Object.fromEntries(form) as Record<string, string>;

// ------------------------------------------------------------- users

export async function changeRole(userId: string, form: FormData) {
  const { db, user } = await staff("roles.manage", "/admin/users");
  if (!docId.safeParse(userId).success) return;
  await setRole(db, user.id, userId, form.get("role") as Role);
  revalidatePath("/admin/users");
}

// ------------------------------------------------------------- orders and pre-orders

export async function updateItems(orderId: string, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("orders.manage", "/admin/orders");
  const parsed = z.object({ order: docId, items: z.array(docId).min(1), status: z.enum(ENUMS.fulfilment_status), message: z.string().max(500) })
    .safeParse({ order: orderId, items: form.getAll("item"), status: form.get("status"), message: form.get("message") });
  if (!parsed.success) return { ok: false, message: "Tick at least one item." };
  const { order, items, status, message } = parsed.data;
  return attempt(async () => { await orders.setItemStatus(db, user.id, order, items, status, message); return "Updated. The customer has been notified."; }, ordersFresh);
}

export async function addNote(orderId: string, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("orders.manage", "/admin/orders");
  const parsed = z.object({ order: docId, body: z.string().trim().min(1).max(2000) }).safeParse({ order: orderId, body: form.get("body") });
  if (!parsed.success) return { ok: false, message: "Write a note first." };
  return attempt(async () => {
    const ref = db.collection("orders").doc(parsed.data.order);
    await db.runTransaction(async (tx) => {
      const notes = (await tx.get(ref)).data()?.order_notes;
      if (!notes) throw new orders.Refusal("order not found");
      const at = new Date().toISOString();
      tx.update(ref, { order_notes: [...notes, { id: String(notes.length + 1), body: parsed.data.body, author_id: user.id, created_at: at }], updated_at: at });
    });
    return "Note added.";
  }, ordersFresh);
}

export async function recordRefund(orderId: string, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("orders.manage", "/admin/orders");
  const amount = Math.round(Number(form.get("amount")) * 100);
  if (!docId.safeParse(orderId).success || !(amount > 0)) return { ok: false, message: "Enter the amount you refunded." };
  return attempt(async () => { await orders.recordRefund(db, user.id, orderId, amount); return "Refund recorded."; }, ordersFresh);
}

export async function recordAgreedFee(orderId: string, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("orders.manage", "/admin/orders");
  const typed = String(form.get("amount") ?? "").trim();
  if (!docId.safeParse(orderId).success || !typed) return { ok: false, message: "Enter the fee you agreed." };
  return attempt(async () => { await orders.recordAgreedFee(db, user.id, orderId, Math.round(Number(typed) * 100)); return "Fee recorded. The customer has been told."; }, ordersFresh);
}

export async function receiveStock(variantId: string, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("preorders.manage", "/admin/preorders");
  const parsed = z.object({ variant: docId, quantity: z.coerce.number().int().min(1).max(100000) }).safeParse({ variant: variantId, quantity: form.get("quantity") });
  if (!parsed.success) return invalid;
  return attempt(async () => {
    const filled = await orders.receiveStock(db, user.id, parsed.data.variant, parsed.data.quantity);
    return `Recorded. ${filled} waiting ${filled === 1 ? "item was" : "items were"} filled.`;
  }, ordersFresh);
}

export async function setPreorderDate(productId: string, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("preorders.manage", "/admin/preorders");
  const parsed = z.object({ product: docId, from: z.iso.date(), to: z.union([z.iso.date(), z.literal("")]) })
    .safeParse({ product: productId, from: form.get("from"), to: form.get("to") });
  if (!parsed.success) return { ok: false, message: "Choose the expected date." };
  const { product, from, to } = parsed.data;
  return attempt(async () => {
    const told = await orders.setPreorderDate(db, user.id, product, from, to);
    return `Saved. ${told} waiting ${told === 1 ? "customer item" : "customer items"} told.`;
  }, ordersFresh);
}

// ------------------------------------------------------------- delivery, pickup and contact details

async function savePlace(collection: "pickup_locations" | "delivery_zones", schema: typeof pickupSchema | typeof zoneSchema, id: string | null, values: unknown): Promise<Result> {
  const { db, user } = await staff("settings.manage", "/admin/delivery");
  const parsed = schema.safeParse(values);
  if (!parsed.success || (id && !docId.safeParse(id).success)) return invalid;
  const data = { ...parsed.data, updated_at: new Date().toISOString() };
  if ("region" in data) {
    const same = await db.collection(collection).where("region", "==", data.region).get();
    if (same.docs.some((d) => d.id !== id && String(d.data().name).toLowerCase() === data.name.toLowerCase())) return { ok: false, message: "That area is already listed for this region." };
  }
  const ref = id ? db.collection(collection).doc(id) : db.collection(collection).doc();
  await (id ? ref.update(data) : ref.set(data));
  await orders.audit(db, user.id, `${collection}.save`, collection, ref.id, { name: data.name });
  await fresh();
  redirect("/admin/delivery");
}

export async function savePickup(id: string | null, values: unknown) {
  return savePlace("pickup_locations", pickupSchema, id, values);
}

export async function saveZone(id: string | null, values: unknown) {
  return savePlace("delivery_zones", zoneSchema, id, values);
}

export async function saveDeliveryRates(values: unknown): Promise<Result> {
  const { db, user } = await staff("settings.manage", "/admin/delivery");
  const parsed = ratesSchema.safeParse(values);
  if (!parsed.success) return invalid;
  await db.collection("settings").doc("delivery").set(parsed.data);
  await orders.audit(db, user.id, "delivery.rates", "settings", "delivery", parsed.data);
  await fresh();
  redirect("/admin/delivery");
}

/** Shows or hides every delivery area matching the search, or every pickup point. */
export async function showPlaces(kind: "areas" | "points", filters: Record<string, string>, form: FormData) {
  const { db, user } = await staff("settings.manage", "/admin/delivery");
  const collection = kind === "areas" ? "delivery_zones" : "pickup_locations";
  const shown = form.get("shown") === "yes";
  const found = kind === "areas" ? filterZones(await rows<Zone>(db.collection(collection)), filters) : await rows<Pickup>(db.collection(collection));
  await catalogue.showPlaces(db, collection, found.map((p) => p.id), shown);
  await orders.audit(db, user.id, `${collection}.${shown ? "show" : "hide"}`, collection, "many", { count: found.length });
  await fresh();
}

export async function saveFaq(id: string | null, values: unknown): Promise<Result> {
  const { db, user } = await staff("support.manage", "/admin/faqs");
  const parsed = faqSchema.safeParse(values);
  if (!parsed.success || (id && !docId.safeParse(id).success)) return invalid;
  return attempt(async () => {
    const ref = id ? db.collection("faqs").doc(id) : db.collection("faqs").doc();
    const data = { ...parsed.data, updated_at: new Date().toISOString() };
    await (id ? ref.update(data) : ref.set(data));
    await orders.audit(db, user.id, "faqs.save", "faqs", ref.id);
    return "Saved.";
  });
}

export async function removeFaq(id: string) {
  const { db, user } = await staff("support.manage", "/admin/faqs");
  const ref = db.collection("faqs").doc(docId.parse(id));
  await ref.delete();
  await orders.audit(db, user.id, "faqs.delete", "faqs", ref.id);
  await fresh();
}

// ------------------------------------------------------------- catalogue

export async function createProduct(values: unknown): Promise<Result> {
  const { db, user } = await staff("catalogue.manage", "/admin/products");
  const parsed = newProductSchema.safeParse(values);
  if (!parsed.success) return firstError(parsed.error);
  if (parsed.data.images.some((i) => !ownImage(i.url))) return invalid;
  if (parsed.data.availability === "available" && parsed.data.quantity > 0) await staff("inventory.manage", "/admin/products");
  const result = await attempt(async () => { await catalogue.createProduct(db, user.id, parsed.data); return "Product added."; }, parsed.data.new_category ? undefined : productsFresh);
  if (result.ok) redirect("/admin/products");
  return result;
}

export async function saveProduct(id: string, values: unknown): Promise<Result> {
  const { db, user } = await staff("catalogue.manage", "/admin/products");
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) return firstError(parsed.error);
  if (!docId.safeParse(id).success) return invalid;
  return attempt(async () => { await catalogue.saveProduct(db, user.id, id, parsed.data); return "Product saved."; }, productsFresh);
}

export async function saveVariant(productId: string, variantId: string | null, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("catalogue.manage", "/admin/products");
  const parsed = variantSchema.safeParse(fields(form));
  if (!parsed.success) return firstError(parsed.error);
  return attempt(async () => { await catalogue.saveVariant(db, user.id, docId.parse(productId), variantId && docId.parse(variantId), parsed.data); return "Variant saved."; }, productsFresh);
}

export async function adjustStock(variantId: string, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("inventory.manage", "/admin/inventory");
  const delta = Number(form.get("delta"));
  return attempt(async () => { await orders.adjustStock(db, user.id, docId.parse(variantId), delta, String(form.get("reason") ?? "").slice(0, 200)); return "Stock updated."; }, productsFresh);
}

export async function addImage(productId: string, url: string, publicId: string): Promise<Result> {
  const { db } = await staff("catalogue.manage", "/admin/products");
  if (!ownImage(url)) return invalid;
  return attempt(async () => { await catalogue.addImage(db, docId.parse(productId), url, publicId); return "Image added."; }, productsFresh);
}

export async function editImage(productId: string, form: FormData) {
  const { db } = await staff("catalogue.manage", "/admin/products");
  await catalogue.editImage(db, docId.parse(productId), docId.parse(form.get("image")), z.enum(["up", "down", "remove"]).parse(form.get("edit")));
  await productsFresh();
}

export async function bulkProducts(_: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("catalogue.manage", "/admin/products");
  const parsed = z.object({ ids: z.array(docId).min(1), action: z.enum(Object.keys(catalogue.BULK) as [catalogue.Bulk]) })
    .safeParse({ ids: form.getAll("id"), action: form.get("action") });
  if (!parsed.success) return { ok: false, message: "Tick some products and choose what to do." };
  const minimum = Math.round(Number(form.get("minimum") ?? 0) * 100) || null;
  return attempt(async () => {
    const skipped = await catalogue.bulkProducts(db, user.id, parsed.data.ids, parsed.data.action, minimum);
    const done = parsed.data.ids.length - skipped;
    const changed = `${done} ${done === 1 ? "product" : "products"} updated.`;
    return skipped ? `${changed} ${skipped} not published: choose a category for them first.` : changed;
  }, productsFresh);
}

export async function removeProduct(productId: string): Promise<Result> {
  const { db, user } = await staff("catalogue.manage", "/admin/products");
  return attempt(async () => {
    const { archived, files } = await catalogue.removeProduct(db, user.id, docId.parse(productId));
    for (const file of files) await destroyImage(file);
    return archived ? "Removed from the shop. It has orders, so it is kept under Archived." : "Deleted.";
  });
}

export async function saveCategory(id: string | null, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("catalogue.manage", "/admin/categories");
  const parsed = categorySchema.safeParse(fields(form));
  if (!parsed.success) return firstError(parsed.error);
  if ([parsed.data.icon_url, parsed.data.image_url].some((u) => u && !ownImage(u))) return invalid;
  return attempt(async () => { await catalogue.saveCategory(db, user.id, id && docId.parse(id), parsed.data); return "Category saved."; });
}

export async function changeCategory(form: FormData) {
  const { db, user } = await staff("catalogue.manage", "/admin/categories");
  const id = docId.parse(form.get("id"));
  const edit = z.enum(["up", "down", "archive", "restore"]).parse(form.get("edit"));
  if (edit === "up" || edit === "down") await catalogue.move(db, "categories", id, edit);
  else await catalogue.archiveCategory(db, user.id, id, edit === "archive");
  await fresh();
}

export async function saveBanner(id: string | null, _: Result | undefined, form: FormData): Promise<Result> {
  const { db, user } = await staff("banners.manage", "/admin/banners");
  const parsed = bannerSchema.safeParse(fields(form));
  if (!parsed.success) return firstError(parsed.error);
  if ([parsed.data.desktop_image_url, parsed.data.mobile_image_url].some((u) => u && !ownImage(u))) return invalid;
  return attempt(async () => { await catalogue.saveBanner(db, user.id, id && docId.parse(id), parsed.data); return "Banner saved."; });
}

export async function changeBanner(form: FormData) {
  const { db, user } = await staff("banners.manage", "/admin/banners");
  const id = docId.parse(form.get("id"));
  const edit = z.enum(["up", "down", "delete"]).parse(form.get("edit"));
  if (edit === "delete") for (const file of await catalogue.deleteBanner(db, user.id, id)) await destroyImage(file);
  else await catalogue.move(db, "banners", id, edit);
  await fresh();
}

const UPLOADS = { products: "catalogue.manage", categories: "catalogue.manage", banners: "banners.manage" } as const;

export async function startUpload(folder: keyof typeof UPLOADS): Promise<UploadTicket | null> {
  await staff(UPLOADS[z.enum(["products", "categories", "banners"]).parse(folder)], "/admin");
  return uploadTicket(folder);
}
