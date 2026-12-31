"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { cloudinary } from "@/lib/media/cloudinary";
import { requirePermission } from "@/lib/security/guard";
import { parseFields } from "./parse";
import { RESOURCES } from "./resources";

export type EditorState = { message?: string };

const imageList = z.array(z.object({ id: z.uuid().optional(), url: z.string().max(1000), publicId: z.string().max(300).optional(), alt: z.string().max(200).optional() })).max(20);
const uuids = z.array(z.uuid()).max(100);
const count = z.coerce.number().int().min(0).max(1_000_000);

export async function saveProduct(_: EditorState, form: FormData): Promise<EditorState> {
  const id = String(form.get("id") ?? "") || null;
  const { supabase } = await requirePermission("catalogue.manage", id ? `/admin/products/${id}` : "/admin/products/new");

  // The same field rules as everywhere else; the web address may be left empty here.
  const productFields = RESOURCES.products.fields!.filter((f) => f.name !== "status").map((f) => (f.name === "slug" ? { ...f, required: false } : f));
  const product = parseFields(productFields, form, true);
  const errors = [...product.errors];

  const variantFields = RESOURCES.variants.fields!.filter((f) => f.name !== "product_id").map((f) => (f.name === "sku" ? { ...f, required: false } : f));
  const keys = form.getAll("row").map(String).slice(0, 50);
  const variants = keys.map((key, n) => {
    const one = new FormData();
    for (const field of variantFields) {
      const value = form.get(`${key}.${field.name}`);
      if (value !== null) one.set(field.name, value);
    }
    const parsed = parseFields(variantFields, one, true);
    errors.push(...parsed.errors.map((e) => (keys.length > 1 ? `Option ${n + 1}: ${e}` : e)));
    const stock = String(form.get(`${key}.stock`) ?? "").trim();
    const amount = count.safeParse(stock);
    if (stock && !amount.success) errors.push("Stock must be a whole number");
    return { ...parsed.row, id: String(form.get(`${key}.id`) ?? "") || null, stock: stock ? amount.data : null, stock_before: Number(form.get(`${key}.stock_before`) ?? 0) };
  });
  if (!variants.length) errors.push("Add a price and availability");

  let images: z.infer<typeof imageList> = [];
  try {
    images = imageList.parse(form.getAll("image").map((v) => JSON.parse(String(v))));
  } catch {
    errors.push("The image list could not be read. Reload the page");
  }
  const config = cloudinary();
  if (images.some((i) => !i.id && !(config && i.url.startsWith(`https://res.cloudinary.com/${config.cloud}/image/upload/`)))) errors.push("Those images did not come from your Cloudinary account");
  if (errors.length) return { message: errors.join(". ") };

  const intent = String(form.get("intent") ?? "");
  const { data, error } = await supabase.rpc("save_product", { p: {
    id, product: product.row, variants, images,
    categories: uuids.parse(form.getAll("category")), collections: uuids.parse(form.getAll("collection")),
    status: ["draft", "published", "hidden"].includes(intent) ? intent : null,
  } });
  if (error) {
    return { message: error.code === "23505" ? "That SKU or web address is already used." : error.code === "23514" ? "A value breaks a rule: check prices, dates, limits and stock."
      : `Could not save: ${error.message}` };
  }
  revalidatePath("/", "layout");
  const saved = data as { id: string; note: string | null };
  // A fresh page load, so new options and images carry their database ids before the next save.
  redirect(`/admin/products/${saved.id}?saved=${Date.now()}${saved.note ? `&note=${encodeURIComponent(saved.note)}` : ""}`);
}
