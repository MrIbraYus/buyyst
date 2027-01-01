import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { waitingByVariant } from "@/features/orders/service";
import { changedSince, readMark, savedCopy } from "@/lib/catalogue-cache";
import { rows } from "@/lib/db";
import type { Banner, Category, Order, Product, Variant, Zone } from "@/lib/types";

// A single shop's records are read whole and filtered here, which also gives free-text search.
// When orders run into the many thousands, this is the place to move to indexed queries and counters.

export const PER_PAGE = 10;

/** What staff are still waiting to receive, from the saved orders. */
export const outstanding = async (db: Firestore) => waitingByVariant(await listAllOrders(db));

export function paginate<T>(items: T[], page: unknown) {
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const current = Math.min(Math.max(1, Math.floor(Number(page)) || 1), pages);
  const start = (current - 1) * PER_PAGE;
  const shown = items.slice(start, start + PER_PAGE);
  return { items: shown, page: current, pages, total: items.length, from: shown.length ? start + 1 : 0, to: start + shown.length };
}

export const free = (v: Variant) => v.stock_on_hand - v.stock_reserved;

export type StockState = "out" | "low" | "ok";
export const stockState = (v: Variant): StockState => (free(v) <= 0 ? "out" : free(v) <= v.low_stock_at ? "low" : "ok");

/** Pre-order products are sold before they arrive, so an empty shelf is not a warning for them. */
export const productStock = (p: Product): StockState => {
  if (p.availability === "preorder") return "ok";
  const states = p.product_variants.filter((v) => v.is_active).map(stockState);
  if (p.availability === "out_of_stock" || states.every((s) => s === "out")) return "out";
  return states.some((s) => s !== "ok") ? "low" : "ok";
};

/** Every product, from the saved copy and whatever changed since. Staff always see the newest. */
export const listAllProducts = async (db: Firestore) => savedCopy<Product[]>(db, "staff-products", await readMark(db),
  () => rows<Product>(db.collection("products")), (old, since) => changedSince(db, "products", old, since));
export const listAllCategories = async (db: Firestore) => (await rows<Category>(db.collection("categories"))).sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
export const listAllBanners = async (db: Firestore) => (await rows<Banner>(db.collection("banners"))).sort((a, b) => a.position - b.position);
/** Orders are never deleted and every change stamps `updated_at`, so only those changed since the saved copy are read. */
export const listAllOrders = async (db: Firestore) => (await savedCopy<Order[]>(db, "staff-orders", `${crypto.randomUUID()}|orders`,
  () => rows<Order>(db.collection("orders")), (old, since) => changedSince(db, "orders", old, since)))
  .sort((a, b) => b.created_at.localeCompare(a.created_at));

type Params = Record<string, string | string[] | undefined>;
const one = (params: Params, key: string) => (typeof params[key] === "string" ? (params[key] as string).trim() : "");

export function filterProducts(products: Product[], params: Params) {
  const q = one(params, "q").toLowerCase(), status = one(params, "status"), availability = one(params, "availability"), category = one(params, "category"), stock = one(params, "stock"), sort = one(params, "sort"), delivery = one(params, "delivery");
  return products
    .filter((p) => (status ? p.status === status : p.status !== "archived")
      && (!availability || p.availability === availability)
      && (!category || p.category_id === category)
      && (!delivery || (p.delivery_type ?? "standard") === delivery)
      && (!stock || (stock === "out" ? productStock(p) === "out" : productStock(p) === "low"))
      && (!q || p.name.toLowerCase().includes(q) || p.product_variants.some((v) => v.sku.toLowerCase().includes(q))))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "price" ? a.price_minor - b.price_minor : b.created_at.localeCompare(a.created_at)));
}

/** Delivery areas matching the settings search, in region order. */
export function filterZones<T extends Zone>(zones: T[], params: Params) {
  const q = one(params, "q").toLowerCase(), region = one(params, "region"), shown = one(params, "shown");
  return zones
    .filter((z) => (!region || z.region === region) && (!shown || z.is_active === (shown === "yes")) && (!q || z.name.toLowerCase().includes(q)))
    .sort((a, b) => a.region.localeCompare(b.region) || a.name.localeCompare(b.name));
}

export function filterOrders(orders: Order[], params: Params) {
  const q = one(params, "q").toLowerCase(), status = one(params, "status"), payment = one(params, "payment"), method = one(params, "method"), type = one(params, "type"), from = one(params, "from"), to = one(params, "to");
  return orders.filter((o) => (!status || o.fulfilment_status === status)
    && (!payment || o.payment_status === payment)
    && (!method || o.method === method)
    && (!type || o.order_items.some((i) => i.is_preorder === (type === "preorder")))
    && (!from || o.created_at.slice(0, 10) >= from)
    && (!to || o.created_at.slice(0, 10) <= to)
    && (!q || [o.reference, o.contact_name, o.contact_phone, o.contact_email].some((v) => v.toLowerCase().includes(q))));
}

/** Each item that has been paid for, newest first, with who bought it. */
export function purchases(orders: Order[], params: Params) {
  const q = one(params, "q").toLowerCase(), product = one(params, "product");
  return orders.filter((o) => o.payment_status !== "pending" && o.payment_status !== "failed")
    .flatMap((order) => order.order_items.map((item) => ({ order, item })))
    .filter(({ order, item }) => (!product || item.product_id === product)
      && (!q || [item.product_name, item.sku, order.reference, order.contact_name, order.contact_phone, order.contact_email].some((v) => v.toLowerCase().includes(q))));
}

/** What was verified as received, less what was recorded as sent back. */
export const revenue = (orders: Order[]) =>
  orders.reduce((sum, o) => sum + o.payments.reduce((n, p) => n + (p.verified_at ? p.amount_minor : 0), 0) - (o.refunded_minor ?? 0), 0);

/** Money verified as received on each of the last `days` days, oldest first. Ghana keeps UTC all year. */
export function dailySales(orders: Order[], days: number, now = new Date()) {
  const totals = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) totals.set(new Date(now.getTime() - i * 86_400_000).toISOString().slice(0, 10), 0);
  for (const order of orders) for (const p of order.payments) {
    const date = p.verified_at?.slice(0, 10);
    if (date && totals.has(date)) totals.set(date, totals.get(date)! + p.amount_minor);
  }
  return [...totals].map(([date, minor]) => ({ date, minor }));
}

export async function dashboard(db: Firestore) {
  const [products, orders, conversations] = await Promise.all([
    listAllProducts(db), listAllOrders(db), db.collection("support_conversations").where("staff_unread", "==", true).get(),
  ]);
  const waiting = waitingByVariant(orders);
  const live = products.filter((p) => p.status !== "archived");
  const count = <T>(items: T[], test: (item: T) => boolean) => items.filter(test).length;
  return {
    products: live.length,
    available: count(live, (p) => p.availability === "available"),
    preorder: count(live, (p) => p.availability === "preorder"),
    lowStock: count(live, (p) => productStock(p) === "low"),
    outOfStock: count(live, (p) => productStock(p) === "out"),
    orders: orders.length,
    paid: count(orders, (o) => o.payment_status === "paid"),
    waiting: waiting.reduce((n, w) => n + w.waiting, 0),
    ready: count(orders, (o) => o.fulfilment_status === "ready_for_pickup" || o.fulfilment_status === "ready_for_delivery"),
    completed: count(orders, (o) => o.fulfilment_status === "completed"),
    revenue: revenue(orders),
    unread: conversations.size,
    recent: orders.slice(0, 5),
    sales: dailySales(orders, 14),
    statuses: Object.entries(orders.reduce<Partial<Record<Order["fulfilment_status"], number>>>((all, o) => ({ ...all, [o.fulfilment_status]: (all[o.fulfilment_status] ?? 0) + 1 }), {})) as [Order["fulfilment_status"], number][],
    stockAlerts: live.filter((p) => productStock(p) !== "ok").slice(0, 5).map((p) => ({ id: p.id, name: p.name, state: productStock(p), free: p.product_variants.reduce((n, v) => n + free(v), 0) })),
  };
}
