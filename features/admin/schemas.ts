import { z } from "zod";
import { DELIVERY_TYPES, FREE_GROUP, type DeliveryType } from "@/lib/delivery";
import { docId } from "@/lib/ids";
import { phone } from "@/lib/phone";
import { ENUMS } from "@/lib/types";

const text = (label: string, max = 200) => z.string().trim().min(1, `Enter the ${label}`).max(max, "That is too long");
const optional = (max: number) => z.string().trim().max(max, "That is too long");

// Typed in cedis, stored in pesewas.
const amount = z.string().trim().regex(/^(\d{1,6}(\.\d{1,2})?)?$/, "Enter an amount such as 25 or 25.50").transform((v) => (v ? Math.round(Number(v) * 100) : null));
const price = amount.refine((v) => v === null || v > 0, "Enter an amount above zero");
const date = z.union([z.literal(""), z.iso.date("Choose a date")]).transform((v) => v || null);
const delivery = {
  delivery_type: z.enum(Object.keys(DELIVERY_TYPES) as [DeliveryType]).default("standard"),
  delivery_min_minor: amount.default(null),
};
/** Only a custom minimum carries an amount. */
const checkDelivery = (p: { delivery_type: DeliveryType; delivery_min_minor: number | null }, fail: (path: string, message: string) => void) => {
  if (p.delivery_type === "custom" && !p.delivery_min_minor) fail("delivery_min_minor", "Enter the minimum delivery fee");
};
const settled = <T extends { delivery_type: DeliveryType; delivery_min_minor: number | null }>(p: T) => ({ ...p, delivery_min_minor: p.delivery_type === "custom" ? p.delivery_min_minor : null });

const slug = z.string().trim().toLowerCase().regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use small letters, numbers and dashes").max(80);

export const slugify = (name: string) => name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";

export const pickupSchema = z.object({
  name: text("name", 120), address: text("address"), opening_hours: text("opening hours"), contact_phone: phone,
  instructions: optional(500), is_active: z.boolean(),
});

export const zoneSchema = z.object({
  name: text("area name", 120),
  region: z.enum(ENUMS.gh_region, "Choose a region"),
  // Empty means the fee is agreed with the customer.
  fee_minor: amount,
  free_zone: z.boolean().default(false).transform((v) => (v ? FREE_GROUP : null)),
  estimated_period: optional(80).transform((v) => v || null),
  is_active: z.boolean(),
});

export const faqSchema = z.object({
  topic: text("topic", 60), question: text("question"), answer: text("answer", 2000),
  position: z.string().trim().regex(/^\d{1,3}$/, "Enter a number from 0 to 999").transform(Number),
  is_published: z.boolean(),
});

export const productSchema = z.object({
  name: text("product name", 160),
  slug,
  category_id: z.union([docId, z.literal("")]).transform((v) => v || null),
  short_description: optional(300),
  description: optional(5000),
  price_minor: price,
  sale_price_minor: price,
  ...delivery,
  availability: z.enum(ENUMS.availability),
  ready_from: date,
  ready_to: date,
  is_featured: z.boolean(),
  status: z.enum(ENUMS.product_status),
}).superRefine((p, ctx) => {
  const fail = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if (p.price_minor === null) fail("price_minor", "Enter the price");
  else if (p.sale_price_minor !== null && p.sale_price_minor >= p.price_minor) fail("sale_price_minor", "The sale price must be lower than the price");
  if (p.ready_to && (!p.ready_from || p.ready_to < p.ready_from)) fail("ready_to", "This date must be on or after the first one");
  if (p.status === "published" && !p.category_id) fail("category_id", "A published product needs a category");
  checkDelivery(p, fail);
}).transform(settled);

/** The short form for adding a product. */
export const newProductSchema = z.object({
  name: text("product name", 160),
  price_minor: price.refine((v) => v !== null, "Enter the price"),
  sale_price_minor: price,
  ...delivery,
  category_id: z.union([docId, z.literal("")]),
  new_category: optional(60),
  availability: z.enum(["available", "preorder"]),
  quantity: z.string().trim().regex(/^\d{0,5}$/, "Enter a whole number").transform(Number),
  ready_from: date,
  ready_to: date,
  description: optional(5000),
  is_featured: z.boolean(),
  publish: z.boolean(),
  images: z.array(z.object({ url: z.string().max(500), publicId: z.string().max(300) })).max(10, "A product can have at most 10 images"),
}).superRefine((p, ctx) => {
  const fail = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if (p.price_minor !== null && p.sale_price_minor !== null && p.sale_price_minor >= p.price_minor) fail("sale_price_minor", "The sale price must be lower than the price");
  if (p.ready_to && (!p.ready_from || p.ready_to < p.ready_from)) fail("ready_to", "The second date must be on or after the first one");
  if (p.publish && !p.category_id && !p.new_category) fail("category_id", "Choose a category, or type a new one");
  checkDelivery(p, fail);
}).transform(settled);

/** "Size: M, Colour: Red" as typed by staff. */
export function parseOptions(value: string): Record<string, string> | null {
  const pairs = value.split(",").map((part) => part.trim()).filter(Boolean).map((part) => part.split(":").map((s) => s.trim()));
  return pairs.every((p) => p.length === 2 && p[0] && p[1]) ? Object.fromEntries(pairs) : null;
}

export const variantSchema = z.object({
  sku: text("stock code", 60),
  options: optional(200).transform((v, ctx) => {
    const parsed = parseOptions(v);
    if (!parsed) { ctx.addIssue({ code: "custom", message: "Write them like Size: M, Colour: Red" }); return z.NEVER; }
    return parsed;
  }),
  price_minor: price,
  sale_price_minor: price,
  low_stock_at: z.coerce.number().int().min(0).max(100000),
  is_active: z.coerce.boolean(),
}).refine((v) => v.sale_price_minor === null || (v.price_minor !== null && v.sale_price_minor < v.price_minor), { path: ["sale_price_minor"], message: "A variant's sale price needs a higher price of its own" });

export const categorySchema = z.object({ name: text("category name", 60), slug, is_active: z.coerce.boolean(), icon_url: z.string(), image_url: z.string() });

// Ghana keeps UTC all year, so the time typed in is the stored time.
const moment = z.string().regex(/^$|^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time").transform((v) => (v ? `${v}:00.000Z` : null));

export const bannerSchema = z.object({
  title: text("title", 120),
  link_url: z.string().trim().max(500).regex(/^$|^\/(?!\/)|^https:\/\//, "Use an address starting with / or https://").transform((v) => v || null),
  desktop_image_url: z.string().min(1, "Upload the desktop image"),
  desktop_public_id: z.string(),
  mobile_image_url: z.string(),
  mobile_public_id: z.string(),
  starts_at: moment,
  ends_at: moment,
  is_active: z.coerce.boolean(),
}).refine((b) => !b.starts_at || !b.ends_at || b.ends_at > b.starts_at, { path: ["ends_at"], message: "The end must be after the start" });

export const ratesSchema = z.object({ ashanti_from_minor: amount, ashanti_to_minor: amount, other_from_minor: amount, other_to_minor: amount })
  .superRefine((r, ctx) => {
    for (const group of ["ashanti", "other"] as const) {
      const from = r[`${group}_from_minor`], to = r[`${group}_to_minor`];
      if ((from === null) !== (to === null) || (from !== null && to !== null && from > to)) ctx.addIssue({ code: "custom", path: [`${group}_to_minor`], message: "Enter both amounts, the higher one second, or leave both empty" });
    }
  });
