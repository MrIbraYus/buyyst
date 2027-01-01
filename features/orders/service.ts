// Every rule about orders, stock and payments. Each change runs in one Firestore transaction,
// which reads everything it needs first and retries if someone else changes it meanwhile.
import type { DocumentReference, Firestore, Transaction } from "firebase-admin/firestore";
import { priceOf } from "@/features/catalogue/product";
import { isOtherArea, quoteDelivery, type DeliveryLine } from "@/lib/delivery";
import { productIdOf } from "@/lib/ids";
import { ENUMS, type Address, type FulfilmentStatus, type Notification, type Order, type OrderItem, type Pickup, type Product, type Profile, type Zone } from "@/lib/types";
import { canMove } from "./status";
import { catalogueMark, stockMark } from "@/lib/catalogue-cache";

/** A message meant to be shown to the person. */
export class Refusal extends Error {}
const refuse = (message: string): never => { throw new Refusal(message); };

const HOLD_MINUTES = 30;
const now = () => new Date().toISOString();

// ---------------------------------------------------------------- notifications and audit

type Note = Pick<Notification, "user_id" | "type" | "title" | "body" | "href"> & { key: string };

/** One event produces one notification, however many times it is processed. */
export async function notify(db: Firestore, notes: Note[]) {
  for (const { key, ...note } of notes) {
    const created_at = now();
    const added = await db.collection("notifications").doc(key.replace(/\//g, "-")).create({ ...note, read_at: null, created_at })
      .then(() => true, (error: { code?: number }) => { if (error.code !== 6) throw error; return false; }); // 6: already exists
    // Kept on the account, so that looking for something new costs nothing beyond reading the account.
    if (added) await db.collection("users").doc(note.user_id).update({ latest_note: { title: note.title, created_at } }).catch(() => {});
  }
}

export async function audit(db: Firestore, actorId: string | null, action: string, entity: string, entityId: string, detail: object = {}) {
  await db.collection("audit_logs").add({ actor_id: actorId, action, entity, entity_id: entityId, detail, created_at: now() });
}

// ---------------------------------------------------------------- stock

/** The products behind a set of variants, read once each inside a transaction and written back once. */
async function stockBook(db: Firestore, tx: Transaction, variantIds: string[]) {
  const ids = [...new Set(variantIds.map(productIdOf))].filter(Boolean);
  const found = new Map<string, { ref: DocumentReference; product: Product; changed: boolean }>();
  await Promise.all(ids.map(async (id) => {
    const ref = db.collection("products").doc(id);
    const snap = await tx.get(ref);
    if (snap.exists) found.set(id, { ref, product: { ...(snap.data() as Product), id }, changed: false });
  }));
  return {
    product: (variantId: string) => found.get(productIdOf(variantId))?.product,
    variant: (variantId: string) => found.get(productIdOf(variantId))?.product.product_variants.find((v) => v.id === variantId),
    change(variantId: string, onHand: number, reserved = 0) {
      const entry = found.get(productIdOf(variantId));
      const variant = entry?.product.product_variants.find((v) => v.id === variantId);
      if (!entry || !variant) return;
      variant.stock_on_hand += onHand;
      variant.stock_reserved = Math.max(0, variant.stock_reserved + reserved);
      entry.changed = true;
    },
    save() {
      const moved = [...found.values()].filter((entry) => entry.changed);
      for (const { ref, product } of moved) tx.update(ref, { product_variants: product.product_variants, updated_at: now() });
      if (moved.length) tx.set(catalogueMark(db), stockMark(), { merge: true }); // shoppers see the new stock
    },
  };
}

function movement(db: Firestore, tx: Transaction, product: Product, variantId: string, delta: number, reason: string, reference: string | null, actorId: string | null) {
  const options = Object.values(product.product_variants.find((v) => v.id === variantId)?.options ?? {}).join(" · ");
  tx.set(db.collection("inventory_movements").doc(), {
    product_id: product.id, variant_id: variantId, label: options ? `${product.name} (${options})` : product.name, delta, reason, reference, actor_id: actorId, created_at: now(),
  });
}

const orderRef = (db: Firestore, id: string) => db.collection("orders").doc(id);

async function readOrder(db: Firestore, tx: Transaction, id: string): Promise<Order> {
  const snap = await tx.get(orderRef(db, id));
  return snap.exists ? { ...(snap.data() as Order), id } : refuse("order not found");
}

const history = (order: Order, status: FulfilmentStatus, message: string | null, actorId: string | null, itemId: string | null = null) =>
  order.order_status_history.push({ id: order.order_status_history.length + 1, order_item_id: itemId, status, customer_message: message, actor_id: actorId, created_at: now() });

const note = (order: Order, body: string, authorId: string | null = null) =>
  order.order_notes.push({ id: `${order.order_notes.length + 1}`, body, author_id: authorId, created_at: now() });

function statusOf(items: OrderItem[]): FulfilmentStatus {
  const live = items.filter((i) => i.fulfilment_status !== "cancelled").map((i) => ENUMS.fulfilment_status.indexOf(i.fulfilment_status));
  return live.length ? ENUMS.fulfilment_status[Math.min(...live)] : "cancelled";
}

function save(db: Firestore, tx: Transaction, order: Order) {
  const { id, ...data } = order;
  tx.set(orderRef(db, id), { ...data, updated_at: now() });
}

/** Gives back the stock held by one unpaid order. */
export async function releaseHold(db: Firestore, orderId: string) {
  await db.runTransaction(async (tx) => {
    const order = await readOrder(db, tx, orderId);
    if (!order.holds.length) return;
    const stock = await stockBook(db, tx, order.holds.map((h) => h.variant_id));
    for (const h of order.holds) stock.change(h.variant_id, 0, -h.quantity);
    stock.save();
    save(db, tx, { ...order, holds: [], hold_until: null });
  });
}

export async function releaseExpired(db: Firestore) {
  const expired = await db.collection("orders").where("hold_until", "<", now()).limit(20).get();
  for (const doc of expired.docs) await releaseHold(db, doc.id);
}

/** Holds an order's in-stock items for 30 minutes, or refuses the whole order. */
function reserve(stock: Awaited<ReturnType<typeof stockBook>>, order: Order) {
  const wanted = new Map<string, { quantity: number; name: string }>();
  for (const i of order.order_items) if (!i.is_preorder) wanted.set(i.variant_id, { quantity: (wanted.get(i.variant_id)?.quantity ?? 0) + i.quantity, name: i.product_name });
  for (const [variantId, { quantity, name }] of wanted) {
    const v = stock.variant(variantId);
    if (!v || v.stock_on_hand - v.stock_reserved < quantity) refuse(`there is not enough stock of ${name}`);
    stock.change(variantId, 0, quantity);
  }
  order.holds = [...wanted].map(([variant_id, { quantity }]) => ({ variant_id, quantity }));
  order.hold_until = order.holds.length ? new Date(Date.now() + HOLD_MINUTES * 60_000).toISOString() : null;
}

export type PaymentRequest = { order_id: string; reference: string; amount: number; email: string };

/** Adds a payment attempt to the order and indexes its reference. */
function attempt(db: Firestore, tx: Transaction, order: Order): PaymentRequest {
  if (order.payments.length >= 10) refuse("this order has had too many payment attempts, please contact us");
  const reference = `${order.reference}-${order.payments.length + 1}`;
  order.payments.push({ reference, amount_minor: order.total_minor, currency: "GHS", status: "pending", channel: null, verified_at: null, created_at: now() });
  tx.create(db.collection("payments").doc(reference), { order_id: order.id, created_at: now() });
  return { order_id: order.id, reference, amount: order.total_minor, email: order.contact_email };
}

// ---------------------------------------------------------------- checkout

export type OrderInput = {
  checkout_id: string; method: "delivery" | "pickup"; items: { variantId: string; quantity: number }[];
  address_id: string | null; zone_id: string | null; pickup_id: string | null;
  /** Where the customer is, when they chose a region's "Other area". */
  area_name?: string | null;
  /** What the checkout showed, so that a changed price is never charged unseen. */
  expected_total?: number;
};

/** Every price and quantity is taken from the database, never from the request. */
export async function placeOrder(db: Firestore, userId: string, input: OrderInput): Promise<PaymentRequest> {
  await releaseExpired(db);
  const quantities = new Map<string, number>();
  for (const i of input.items) quantities.set(i.variantId, (quantities.get(i.variantId) ?? 0) + i.quantity);
  if (!quantities.size || quantities.size > 50) refuse("your cart is empty");
  if ([...quantities.values()].some((q) => !Number.isInteger(q) || q < 1 || q > 99)) refuse("check the quantities in your cart");

  const ref = db.collection("orders").doc();
  const result = await db.runTransaction(async (tx) => {
    const doc = async <T>(collection: string, id: string | null) => {
      if (!id) return null;
      const snap = await tx.get(db.collection(collection).doc(id));
      return snap.exists ? ({ ...(snap.data() as T), id }) : null;
    };
    const profile = await doc<Profile>("users", userId);
    if (!profile || profile.status !== "active") refuse("sign in to place an order");
    const p = profile!;
    // One checkout page makes one order, however many times Pay is pressed.
    const claim = db.collection("checkouts").doc(`${userId}_${input.checkout_id}`);
    if ((await tx.get(claim)).exists) refuse("this order was already created, open it from your account");
    if (!p.phone) refuse("add your phone number first");
    if (p.full_name.trim().length < 2) refuse("add your name first");
    // Stops one account from holding all the stock with orders it never pays for.
    const mine = await tx.get(db.collection("orders").where("user_id", "==", userId));
    const since = new Date(Date.now() - 3_600_000).toISOString();
    if (mine.docs.filter((d) => (d.data() as Order).payment_status !== "paid" && (d.data() as Order).created_at > since).length >= 5) {
      refuse("you have several unpaid orders, please try again in an hour");
    }

    let address: Order["delivery_address"] = null, pickup: Order["pickup_location"] = null;
    let zone: Zone | undefined, zoneId: string | null = null;
    if (input.method === "delivery") {
      const a = await doc<Address>("addresses", input.address_id);
      if (!a || a.user_id !== userId) refuse("choose a delivery address");
      const areas = await tx.get(db.collection("delivery_zones").where("region", "==", a!.region));
      if (areas.docs.some((d) => (d.data() as Zone).is_active)) {
        const chosen = areas.docs.find((d) => d.id === input.zone_id && (d.data() as Zone).is_active);
        if (!chosen) refuse("choose a delivery area for your region");
        zone = chosen!.data() as Zone;
        zoneId = chosen!.id;
      }
      const { id, user_id, is_default, created_at, zone_id, ...kept } = a!;
      void id; void user_id; void is_default; void created_at; void zone_id;
      const named = input.area_name?.trim().slice(0, 80) ?? "";
      const other = !!zone && isOtherArea(zone.name);
      if (other && named.length < 2) refuse("enter the name of your area");
      address = { ...kept, area: other ? `${named} (${zone!.name})` : zone?.name ?? null, estimated_period: zone?.estimated_period ?? null };
    } else {
      const k = await doc<Pickup>("pickup_locations", input.pickup_id);
      if (!k || !k.is_active) refuse("choose a pickup point");
      pickup = { name: k!.name, address: k!.address, opening_hours: k!.opening_hours, contact_phone: k!.contact_phone, instructions: k!.instructions };
    }

    const stock = await stockBook(db, tx, [...quantities.keys()]);
    const items: OrderItem[] = [...quantities].map(([variantId, quantity], n) => {
      const product = stock.product(variantId), v = stock.variant(variantId);
      if (!product || !v || !v.is_active || product.status !== "published" || product.availability === "out_of_stock") refuse("an item in your cart is no longer available");
      const preorder = product!.availability === "preorder";
      return {
        id: `${ref.id}-${n + 1}`, variant_id: variantId, product_id: product!.id, product_name: product!.name, variant_options: v!.options, sku: v!.sku,
        image_url: [...product!.product_images].sort((a, b) => a.position - b.position)[0]?.url ?? null,
        unit_price_minor: priceOf(product!, v).now, quantity, is_preorder: preorder,
        ready_from: preorder ? product!.ready_from : null, ready_to: preorder ? product!.ready_to : null,
        fulfilment_status: "order_received", allocated_quantity: 0,
      };
    });
    const subtotal = items.reduce((sum, i) => sum + i.unit_price_minor * i.quantity, 0);
    const lines = items.map((i) => {
      const product = stock.product(i.variant_id)!;
      return { product_id: product.id, type: product.delivery_type ?? "standard", minimum: product.delivery_type === "custom" ? product.delivery_min_minor ?? null : null };
    });
    const quote = quoteDelivery(input.method, zone ?? null, lines satisfies DeliveryLine[]);
    if (quote.reason === "pickup_only") refuse("something in your cart can only be collected, choose pickup");
    const total = subtotal + (quote.fee ?? 0);
    if (input.expected_total !== undefined && input.expected_total !== total) refuse("the price or delivery fee has changed, check the new total and pay again");
    const order: Order = {
      id: ref.id, reference: `BY-${crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`, user_id: userId,
      contact_name: p.full_name, contact_email: p.email, contact_phone: p.phone!, contact_whatsapp: p.whatsapp, contact_alt_phone: p.alt_phone,
      method: input.method, delivery_address: address, pickup_location: pickup,
      subtotal_minor: subtotal, delivery_fee_minor: quote.fee, total_minor: total, delivery_quote: { ...quote, zone_id: zoneId, lines },
      payment_status: "pending", fulfilment_status: "order_received",
      order_items: items, order_status_history: [], order_notes: [], payments: [], holds: [], hold_until: null, created_at: now(), updated_at: now(),
    };
    reserve(stock, order);
    history(order, "order_received", "Order created. Waiting for payment.", userId);
    const request = attempt(db, tx, order);
    stock.save();
    tx.create(claim, { order_id: order.id, created_at: now() });
    save(db, tx, order);
    return { request, reference: order.reference };
  });
  await notify(db, [{ key: `placed:${ref.id}`, user_id: userId, type: "order_placed", title: `Order ${result.reference} created`, body: "We will confirm it as soon as your payment is received.", href: `/account/orders/${ref.id}` }]);
  return result.request;
}

/** A new attempt at paying an unpaid order, at the prices it was placed with. */
export async function retryPayment(db: Firestore, userId: string, orderId: string): Promise<PaymentRequest> {
  await releaseExpired(db);
  await releaseHold(db, orderId).catch(() => {});
  return db.runTransaction(async (tx) => {
    const order = await readOrder(db, tx, orderId);
    const profile = await tx.get(db.collection("users").doc(userId));
    if (order.user_id !== userId || (profile.data() as Profile | undefined)?.status !== "active") refuse("order not found");
    if (!["pending", "failed"].includes(order.payment_status) || order.fulfilment_status === "cancelled") refuse("this order cannot be paid again");
    const stock = await stockBook(db, tx, order.order_items.map((i) => i.variant_id));
    for (const i of order.order_items) {
      const product = stock.product(i.variant_id), v = stock.variant(i.variant_id);
      if (!v?.is_active || product?.status !== "published" || product.availability === "out_of_stock") refuse("an item in this order is no longer available");
    }
    reserve(stock, order);
    order.payment_status = "pending";
    const request = attempt(db, tx, order);
    stock.save();
    save(db, tx, order);
    return request;
  });
}

// ---------------------------------------------------------------- payments

export type PaymentOutcome = "paid" | "already" | "mismatch" | "duplicate" | "unknown";

export async function orderOfPayment(db: Firestore, reference: string): Promise<string | null> {
  const snap = await db.collection("payments").doc(reference).get();
  return snap.exists ? (snap.data() as { order_id: string }).order_id : null;
}

/** Called only after Paystack itself has reported the transaction. Safe to call again. */
export async function confirmPayment(db: Firestore, reference: string, amount: number, currency: string, channel: string): Promise<PaymentOutcome> {
  const orderId = await orderOfPayment(db, reference);
  if (!orderId) return "unknown";
  const outcome = await db.runTransaction(async (tx) => {
    const order = await readOrder(db, tx, orderId);
    const payment = order.payments.find((p) => p.reference === reference);
    if (!payment) return { result: "unknown" as const };
    if (payment.verified_at) return { result: "already" as const };
    if (amount !== payment.amount_minor || currency !== payment.currency) {
      note(order, `Paystack reported ${currency} ${amount} for ${reference}, expected ${payment.amount_minor}. Check before acting.`);
      save(db, tx, order);
      return { result: "mismatch" as const };
    }
    if (order.payments.some((p) => p.verified_at)) {
      note(order, `This order was paid twice. Refund the payment with reference ${reference}`);
      save(db, tx, order);
      return { result: "duplicate" as const };
    }
    const cart = db.collection("carts").doc(order.user_id);
    const saved = (await tx.get(cart)).data() as { items: { variantId: string; quantity: number }[] } | undefined;
    const stock = await stockBook(db, tx, order.order_items.map((i) => i.variant_id));
    Object.assign(payment, { status: "paid", channel, verified_at: now() });
    order.payment_status = "paid";

    if (order.fulfilment_status === "cancelled") {
      note(order, `Paid after the order was cancelled. Refund the payment with reference ${reference}`);
      save(db, tx, order);
      return { result: "paid" as const, order };
    }
    for (const item of order.order_items) {
      if (item.is_preorder) { item.fulfilment_status = "awaiting_availability"; continue; }
      const held = order.holds.some((h) => h.variant_id === item.variant_id);
      const v = stock.variant(item.variant_id);
      if (v && (held || v.stock_on_hand - v.stock_reserved >= item.quantity) && v.stock_on_hand >= item.quantity) {
        stock.change(item.variant_id, -item.quantity, held ? -item.quantity : 0);
        movement(db, tx, stock.product(item.variant_id)!, item.variant_id, -item.quantity, "Sold", order.reference, null);
        item.fulfilment_status = "processing";
        item.allocated_quantity = item.quantity;
      } else {
        // The hold ran out before the money arrived and someone else bought the stock.
        note(order, `Paid, but there is not enough stock of: ${item.product_name}`);
      }
    }
    order.holds = [];
    order.hold_until = null;
    order.fulfilment_status = order.order_items.some((i) => i.is_preorder) ? "awaiting_availability" : "processing";
    history(order, order.fulfilment_status, "Payment confirmed.", null);
    stock.save();
    if (saved) tx.set(cart, { items: saved.items.filter((i) => !order.order_items.some((o) => o.variant_id === i.variantId)) });
    save(db, tx, order);
    return { result: "paid" as const, order };
  });
  if (outcome.result === "paid") {
    const o = outcome.order;
    await notify(db, [{ key: `paid:${o.id}`, user_id: o.user_id, type: "payment_confirmed", title: `Payment received for ${o.reference}`, body: "Thank you. We are now working on your order.", href: `/account/orders/${o.id}` }]);
  }
  return outcome.result;
}

export async function failPayment(db: Firestore, reference: string) {
  const orderId = await orderOfPayment(db, reference);
  if (!orderId) return;
  await db.runTransaction(async (tx) => {
    const order = await readOrder(db, tx, orderId);
    const payment = order.payments.find((p) => p.reference === reference);
    if (!payment || payment.status !== "pending") return;
    payment.status = "failed";
    // Another attempt may still be under way.
    if (!order.payments.some((p) => p.status === "pending" || p.status === "paid")) {
      const stock = await stockBook(db, tx, order.holds.map((h) => h.variant_id));
      for (const h of order.holds) stock.change(h.variant_id, 0, -h.quantity);
      stock.save();
      Object.assign(order, { holds: [], hold_until: null });
      if (order.payment_status === "pending") order.payment_status = "failed";
    }
    save(db, tx, order);
  });
}

// ---------------------------------------------------------------- fulfilment (staff)

const TITLES: Partial<Record<FulfilmentStatus, string>> = {
  ready_for_pickup: "Ready for pickup", ready_for_delivery: "Ready for delivery", out_for_delivery: "Out for delivery", completed: "Order completed", cancelled: "Order cancelled",
};

export async function setItemStatus(db: Firestore, actorId: string, orderId: string, itemIds: string[], to: FulfilmentStatus, message: string) {
  const text = message.trim() || null;
  const done = await db.runTransaction(async (tx) => {
    const order = await readOrder(db, tx, orderId);
    const chosen = order.order_items.filter((i) => itemIds.includes(i.id));
    if (!chosen.length) refuse("choose at least one item");
    const stock = await stockBook(db, tx, [...chosen.map((i) => i.variant_id), ...order.holds.map((h) => h.variant_id)]);
    for (const item of chosen) {
      if (!canMove(order.method, item.fulfilment_status, to)) refuse(`${item.product_name} cannot be marked ${to.replace(/_/g, " ")} from here`);
      if (to !== "cancelled" && order.payment_status === "pending") refuse("this order has not been paid");
      if (to === "cancelled" && item.allocated_quantity > 0) {
        const product = stock.product(item.variant_id);
        stock.change(item.variant_id, item.allocated_quantity);
        if (product) movement(db, tx, product, item.variant_id, item.allocated_quantity, "Order cancelled", order.reference, actorId);
        item.allocated_quantity = 0;
      }
      item.fulfilment_status = to;
    }
    if (to === "cancelled") {
      // Holds belong to the whole order, so they are given back only when nothing in it is left.
      if (order.order_items.every((i) => i.fulfilment_status === "cancelled")) {
        for (const h of order.holds) stock.change(h.variant_id, 0, -h.quantity);
        Object.assign(order, { holds: [], hold_until: null });
      }
      if (order.payment_status === "paid") note(order, "Items cancelled on a paid order. Arrange the refund in Paystack.", actorId);
    }
    order.fulfilment_status = statusOf(order.order_items);
    history(order, to, text, actorId);
    stock.save();
    save(db, tx, order);
    return order;
  });
  const count = itemIds.length;
  await notify(db, [{
    key: `${to}:${orderId}:${[...itemIds].sort().join(",")}`, user_id: done.user_id, type: to, title: `${TITLES[to]}: ${done.reference}`,
    body: text ?? `${count} ${count === 1 ? "item" : "items"} updated. Open the order to see the details.`, href: `/account/orders/${orderId}`,
  }]);
  await audit(db, actorId, `order.${to}`, "order", orderId, { items: itemIds });
}

const waiting = (order: Order, item: OrderItem) =>
  order.payment_status === "paid" && item.allocated_quantity < item.quantity && (item.fulfilment_status === "order_received" || item.fulfilment_status === "awaiting_availability");

/** Records stock that has arrived and gives it to paid orders that are waiting, oldest first. */
export async function receiveStock(db: Firestore, actorId: string, variantId: string, quantity: number): Promise<number> {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100_000) refuse("enter how many arrived");
  const result = await db.runTransaction(async (tx) => {
    const paid = await tx.get(db.collection("orders").where("payment_status", "==", "paid"));
    const stock = await stockBook(db, tx, [variantId]);
    const v = stock.variant(variantId), product = stock.product(variantId);
    if (!v || !product) refuse("product not found");
    stock.change(variantId, quantity);
    movement(db, tx, product!, variantId, quantity, "Received", null, actorId);

    const filled: { order: Order; item: OrderItem }[] = [];
    const orders = paid.docs.map((d) => ({ ...(d.data() as Order), id: d.id })).sort((a, b) => a.created_at.localeCompare(b.created_at));
    for (const order of orders) {
      let changed = false;
      for (const item of order.order_items) {
        const free = v!.stock_on_hand - v!.stock_reserved;
        if (free <= 0 || item.variant_id !== variantId || !waiting(order, item)) continue;
        const need = item.quantity - item.allocated_quantity, take = Math.min(need, free);
        stock.change(variantId, -take);
        movement(db, tx, product!, variantId, -take, "Allocated", order.reference, actorId);
        item.allocated_quantity += take;
        changed = true;
        // A partly filled item stays waiting, and its customer is not told it has arrived.
        if (take === need) {
          item.fulfilment_status = "product_available";
          history(order, "product_available", `${item.product_name} has arrived.`, actorId, item.id);
          filled.push({ order, item });
        }
      }
      if (changed) {
        order.fulfilment_status = statusOf(order.order_items);
        save(db, tx, order);
      }
    }
    stock.save();
    return filled;
  });
  await notify(db, result.map(({ order, item }) => ({
    key: `arrived:${item.id}`, user_id: order.user_id, type: "product_available", title: `${item.product_name} has arrived`,
    body: `Order ${order.reference}: we will contact you to arrange delivery or pickup.`, href: `/account/orders/${order.id}`,
  })));
  await audit(db, actorId, "preorder.receive", "variant", variantId, { quantity, items_filled: result.length });
  return result.length;
}

/** Changes a pre-order estimate and tells everyone still waiting for it. */
export async function setPreorderDate(db: Firestore, actorId: string, productId: string, from: string, to: string): Promise<number> {
  if (!from || (to && to < from)) refuse("check the dates");
  const text = [from, to !== from ? to : ""].filter(Boolean)
    .map((d) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d))).join(" to ");
  const told = await db.runTransaction(async (tx) => {
    const ref = db.collection("products").doc(productId);
    if (!(await tx.get(ref)).exists) refuse("product not found");
    const paid = await tx.get(db.collection("orders").where("payment_status", "==", "paid"));
    tx.update(ref, { ready_from: from, ready_to: to || from, updated_at: now() });
    tx.set(catalogueMark(db), stockMark(), { merge: true });
    const affected: { order: Order; item: OrderItem }[] = [];
    for (const d of paid.docs) {
      const order = { ...(d.data() as Order), id: d.id };
      const mine = order.order_items.filter((i) => i.is_preorder && i.product_id === productId && (i.fulfilment_status === "order_received" || i.fulfilment_status === "awaiting_availability"));
      for (const item of mine) {
        Object.assign(item, { ready_from: from, ready_to: to || from });
        history(order, "awaiting_availability", `${item.product_name} is now expected ${text}.`, actorId, item.id);
        affected.push({ order, item });
      }
      if (mine.length) save(db, tx, order);
    }
    return affected;
  });
  await notify(db, told.map(({ order, item }) => ({
    key: `date:${item.id}:${from}:${to}`, user_id: order.user_id, type: "preorder_date", title: `New date for ${item.product_name}`,
    body: `Order ${order.reference}: now expected ${text}.`, href: `/account/orders/${order.id}`,
  })));
  await audit(db, actorId, "preorder.date", "product", productId, { from, to });
  return told.length;
}

export type Waiting = {
  variant_id: string; product_id: string; product_name: string; sku: string; waiting: number; orders: number; ready_from: string | null; ready_to: string | null;
  customers: { order_id: string; reference: string; name: string; quantity: number; allocated: number }[];
};

/** What staff are still waiting to receive. */
export async function outstandingPreorders(db: Firestore): Promise<Waiting[]> {
  const paid = await db.collection("orders").where("payment_status", "==", "paid").get();
  return waitingByVariant(paid.docs.map((d) => ({ ...(d.data() as Order), id: d.id })));
}

export function waitingByVariant(orders: Order[]): Waiting[] {
  const byVariant = new Map<string, Waiting & { ids: Set<string> }>();
  for (const order of orders) {
    if (order.payment_status !== "paid") continue;
    for (const i of order.order_items) {
      if (!waiting(order, i)) continue;
      const entry = byVariant.get(i.variant_id) ?? { variant_id: i.variant_id, product_id: i.product_id, product_name: i.product_name, sku: i.sku, waiting: 0, orders: 0, ready_from: i.ready_from, ready_to: i.ready_to, customers: [], ids: new Set<string>() };
      entry.customers.push({ order_id: order.id, reference: order.reference, name: order.contact_name, quantity: i.quantity, allocated: i.allocated_quantity });
      entry.waiting += i.quantity - i.allocated_quantity;
      entry.ids.add(order.id);
      byVariant.set(i.variant_id, entry);
    }
  }
  return [...byVariant.values()].map(({ ids, ...w }) => ({ ...w, orders: ids.size })).sort((a, b) => a.product_name.localeCompare(b.product_name));
}

/** The only way staff change stock by hand, so that every change has a reason and a history. */
export async function adjustStock(db: Firestore, actorId: string, variantId: string, delta: number, reason: string) {
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 100_000) refuse("enter a whole number, such as 5 or -2");
  if (reason.trim().length < 3) refuse("say why the stock is changing");
  await db.runTransaction(async (tx) => {
    const stock = await stockBook(db, tx, [variantId]);
    const v = stock.variant(variantId), product = stock.product(variantId);
    if (!v || !product) refuse("product not found");
    if (v!.stock_on_hand + delta < v!.stock_reserved) refuse("stock cannot go below the quantity already reserved");
    stock.change(variantId, delta);
    movement(db, tx, product!, variantId, delta, reason.trim(), null, actorId);
    stock.save();
  });
  await audit(db, actorId, "stock.adjust", "variant", variantId, { delta, reason });
}

/** Records the delivery fee agreed with a customer. It is paid separately: no payment or total is altered. */
export async function recordAgreedFee(db: Firestore, actorId: string, orderId: string, amount: number) {
  const order = await db.runTransaction(async (tx) => {
    const order = await readOrder(db, tx, orderId);
    if (order.method !== "delivery" || order.delivery_fee_minor !== null) refuse("this order already has its delivery fee");
    const least = order.delivery_quote?.minimum ?? 0;
    if (!Number.isInteger(amount) || amount < 0 || amount > 1_000_000) refuse("enter the fee you agreed");
    if (amount < least) refuse(`these items need a delivery fee of at least GHS ${(least / 100).toFixed(2)}`);
    order.agreed_fee_minor = amount;
    note(order, `Delivery fee of GHS ${(amount / 100).toFixed(2)} agreed, to be paid separately.`, actorId);
    save(db, tx, order);
    return order;
  });
  await notify(db, [{ key: `fee:${orderId}:${amount}`, user_id: order.user_id, type: "delivery_fee", title: `Delivery fee for ${order.reference}`, body: `GHS ${(amount / 100).toFixed(2)}, paid separately from your order.`, href: `/account/orders/${orderId}` }]);
  await audit(db, actorId, "order.delivery_fee", "order", orderId, { amount });
}

/** Records money already sent back in Paystack, so that revenue stays true. It moves no money itself. */
export async function recordRefund(db: Firestore, actorId: string, orderId: string, amount: number) {
  await db.runTransaction(async (tx) => {
    const order = await readOrder(db, tx, orderId);
    const paid = order.payments.find((p) => p.verified_at)?.amount_minor ?? 0;
    const refunded = order.refunded_minor ?? 0;
    if (!Number.isInteger(amount) || amount < 1 || amount > paid - refunded) refuse("the refund cannot be more than what was paid");
    order.refunded_minor = refunded + amount;
    // A partly refunded order stays "paid", so that whatever is still owed to the customer is still supplied.
    if (order.refunded_minor === paid) order.payment_status = "refunded";
    note(order, `Refund of GHS ${(amount / 100).toFixed(2)} recorded.`, actorId);
    save(db, tx, order);
  });
  await audit(db, actorId, "order.refund", "order", orderId, { amount });
}
