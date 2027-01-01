import { canMove } from "../features/orders/status";
import { beforeEach, describe, expect, it } from "vitest";
import { unreadNotifications } from "../features/notifications/queries";
import * as shop from "../features/orders/service";
import type { Notification, Order, Product } from "../lib/types";
import { fakeFirestore } from "./support/firestore";

let db: ReturnType<typeof fakeFirestore>;
const SHOE = "shoe_v1", PHONE = "phone_v1";
const order = (id: string) => db.dump<Order>("orders").find((o) => o.id === id)!;
const stock = (variantId: string) => {
  const v = db.dump<Product>("products").flatMap((p) => p.product_variants).find((x) => x.id === variantId)!;
  return [v.stock_on_hand, v.stock_reserved];
};
const kinds = (user: string) => db.dump<Notification>("notifications").filter((n) => n.user_id === user).map((n) => n.type);
const place = (user: string, items: [string, number][], checkout_id: string = crypto.randomUUID()) =>
  shop.placeOrder(db, user, { checkout_id, method: "pickup", pickup_id: "k", address_id: null, zone_id: null, items: items.map(([variantId, quantity]) => ({ variantId, quantity })) });
const pay = (r: shop.PaymentRequest, amount = r.amount, currency = "GHS") => shop.confirmPayment(db, r.reference, amount, currency, "card");
const expire = async () => {
  for (const o of db.dump<Order>("orders")) if (o.hold_until) await db.collection("orders").doc(o.id).update({ hold_until: "2000-01-01T00:00:00.000Z" });
  await shop.releaseExpired(db);
};

beforeEach(async () => {
  db = fakeFirestore();
  for (const [id, name, phone] of [["ama", "Ama Mensah", "+233200000001"], ["kofi", "Kofi Boateng", "+233200000002"]]) {
    await db.collection("users").doc(id).set({ email: `${id}@example.test`, full_name: name, phone, whatsapp: null, alt_phone: null, status: "active" });
  }
  const product = (id: string, price: number, sale: number | null, availability: string, onHand: number) => db.collection("products").doc(id).set({
    name: id, status: "published", availability, price_minor: price, sale_price_minor: sale, ready_from: null, ready_to: null, product_images: [],
    product_variants: [{ id: `${id}_v1`, sku: id, options: {}, price_minor: null, sale_price_minor: null, stock_on_hand: onHand, stock_reserved: 0, is_active: true }],
  });
  await product("shoe", 10000, 8000, "available", 5);
  await product("phone", 50000, null, "preorder", 0);
  await db.collection("pickup_locations").doc("k").set({ name: "p", address: "a", opening_hours: "h", contact_phone: "1", instructions: "", is_active: true });
});

describe("checkout", () => {
  it("prices from the database and holds only in-stock items", async () => {
    const r = await place("ama", [[SHOE, 2], [PHONE, 1]]);
    expect(r.amount).toBe(2 * 8000 + 50000);
    expect(stock(SHOE)).toEqual([5, 2]);
  });

  it("refuses to oversell, and leaves nothing behind when it does", async () => {
    await place("ama", [[SHOE, 2]]);
    await expect(place("kofi", [[SHOE, 4]])).rejects.toThrow(/not enough stock/);
    expect(stock(SHOE)).toEqual([5, 2]);
    expect(db.dump("orders")).toHaveLength(1);
    expect(db.dump("payments")).toHaveLength(1);
  });

  it("does not sell the same last unit to two people at once", async () => {
    const results = await Promise.allSettled([place("ama", [[SHOE, 5]]), place("kofi", [[SHOE, 1]])]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });

  it("makes one order for one checkout, and limits unpaid orders", async () => {
    await place("kofi", [[PHONE, 1]], "same");
    await expect(place("kofi", [[PHONE, 1]], "same")).rejects.toThrow(/already created/);
    for (let i = 0; i < 4; i++) await place("kofi", [[PHONE, 1]]);
    await expect(place("kofi", [[PHONE, 1]])).rejects.toThrow(/several unpaid/);
  });

  it("records a correct payment once, and rejects a wrong one", async () => {
    const r = await place("ama", [[SHOE, 2], [PHONE, 1]]);
    expect(await pay(r, r.amount - 1)).toBe("mismatch");
    expect(await pay(r, r.amount, "NGN")).toBe("mismatch");
    expect(await pay(r)).toBe("paid");
    expect(await pay(r)).toBe("already");
    expect(stock(SHOE)).toEqual([3, 0]);
    expect(order(r.order_id).fulfilment_status).toBe("awaiting_availability");
    expect(kinds("ama").filter((t) => t === "payment_confirmed")).toHaveLength(1);
  });

  it("releases stock on failure, takes it again on retry, and flags a double payment", async () => {
    const first = await place("ama", [[SHOE, 2]]);
    await shop.failPayment(db, first.reference);
    expect(stock(SHOE)).toEqual([5, 0]);
    await expect(shop.retryPayment(db, "kofi", first.order_id)).rejects.toThrow(/not found/);
    const again = await shop.retryPayment(db, "ama", first.order_id);
    expect(again.reference).not.toBe(first.reference);
    expect(stock(SHOE)).toEqual([5, 2]);
    expect(await pay(again)).toBe("paid");
    expect(await pay(first)).toBe("duplicate");
    expect(stock(SHOE)).toEqual([3, 0]);
  });

  it("gives expired holds back, and flags a late payment when the stock has gone", async () => {
    const late = await place("kofi", [[SHOE, 5]]);
    await expire();
    expect(stock(SHOE)).toEqual([5, 0]);
    expect(await pay(await place("ama", [[SHOE, 5]]))).toBe("paid");
    expect(await pay(late)).toBe("paid");
    expect(stock(SHOE)).toEqual([0, 0]);
    expect(order(late.order_id).order_notes[0].body).toMatch(/not enough stock/);
  });
});

describe("fulfilment", () => {
  const buy = async (user: string, items: [string, number][]) => { const r = await place(user, items); await pay(r); return order(r.order_id); };
  const set = (o: Order, ids: string[], to: Order["fulfilment_status"]) => shop.setItemStatus(db, "staff", o.id, ids, to, "");

  it("moves one item at a time and holds the order at the least advanced one", async () => {
    const o = await buy("ama", [[SHOE, 2], [PHONE, 2]]);
    const [shoe, phone] = o.order_items;
    await set(o, [shoe.id], "ready_for_pickup");
    expect(order(o.id).fulfilment_status).toBe("awaiting_availability");
    await expect(set(o, [shoe.id], "out_for_delivery")).rejects.toThrow(/cannot be marked/);
    await expect(set(o, [phone.id], "ready_for_pickup")).rejects.toThrow(/cannot be marked/);
  });

  it("gives arriving stock to the oldest paid orders, and announces only filled ones", async () => {
    await buy("ama", [[PHONE, 2]]);
    const second = await buy("kofi", [[PHONE, 2]]);
    await db.collection("orders").doc(second.id).update({ created_at: "2999-01-01T00:00:00.000Z" });
    expect(await shop.receiveStock(db, "staff", PHONE, 3)).toBe(1);
    expect(stock(PHONE)).toEqual([0, 0]);
    expect(kinds("ama")).toContain("product_available");
    expect(kinds("kofi")).not.toContain("product_available");
    expect(await shop.outstandingPreorders(db)).toMatchObject([{ waiting: 1, orders: 1 }]);
  });

  it("tells waiting customers once about a new date", async () => {
    await buy("kofi", [[PHONE, 1]]);
    await shop.setPreorderDate(db, "staff", "phone", "2027-02-01", "2027-02-05");
    await shop.setPreorderDate(db, "staff", "phone", "2027-02-01", "2027-02-05");
    expect(kinds("kofi").filter((t) => t === "preorder_date")).toHaveLength(1);
  });

  it("returns stock and flags a refund when paid items are cancelled", async () => {
    const o = await buy("ama", [[SHOE, 3]]);
    await set(o, o.order_items.map((i) => i.id), "cancelled");
    expect(stock(SHOE)).toEqual([5, 0]);
    expect(order(o.id).fulfilment_status).toBe("cancelled");
    expect(order(o.id).order_notes.at(-1)?.body).toMatch(/refund/i);
  });

  it("will not let a hand adjustment take reserved stock", async () => {
    await place("ama", [[SHOE, 4]]);
    await expect(shop.adjustStock(db, "staff", SHOE, -2, "damaged")).rejects.toThrow(/reserved/);
    await shop.adjustStock(db, "staff", SHOE, -1, "damaged");
    expect(stock(SHOE)).toEqual([4, 4]);
  });
});

describe("refunds", () => {
  it("records no more than was paid, and stops supplying only when all of it is returned", async () => {
    const r = await place("ama", [[PHONE, 1]]);
    await expect(shop.recordRefund(db, "staff", r.order_id, 100)).rejects.toThrow(/more than/);
    await pay(r);
    await shop.recordRefund(db, "staff", r.order_id, 10000);
    expect(order(r.order_id).payment_status).toBe("paid");
    await expect(shop.recordRefund(db, "staff", r.order_id, 40001)).rejects.toThrow(/more than/);
    await shop.recordRefund(db, "staff", r.order_id, 40000);
    expect(order(r.order_id)).toMatchObject({ payment_status: "refunded", refunded_minor: 50000 });
    expect(await shop.outstandingPreorders(db)).toEqual([]);
  });
});

describe("unread notifications", () => {
  it("lists only this person's unread ones", async () => {
    await pay(await place("ama", [[PHONE, 1]]));
    expect(await unreadNotifications(db, "ama")).toHaveLength(2);
    await db.collection("notifications").doc(db.dump<Notification>("notifications")[0].id).update({ read_at: "2027-01-01" });
    expect(await unreadNotifications(db, "ama")).toHaveLength(1);
    expect(await unreadNotifications(db, "kofi")).toEqual([]);
  });
});

describe("status steps", () => {
  it("offers only what can follow", () => {
    expect(canMove("delivery", "awaiting_availability", "completed")).toBe(false);
    expect(canMove("delivery", "awaiting_availability", "cancelled")).toBe(true);
    expect(canMove("delivery", "product_available", "ready_for_delivery")).toBe(true);
    expect(canMove("pickup", "product_available", "ready_for_delivery")).toBe(false);
  });
});

describe("delivery charges", () => {
  const deliver = (expected_total?: number, zone_id: string | null = "kw") =>
    shop.placeOrder(db, "ama", { checkout_id: crypto.randomUUID(), method: "delivery", pickup_id: null, address_id: "home", zone_id, expected_total, items: [{ variantId: SHOE, quantity: 2 }] });

  beforeEach(async () => {
    await db.collection("addresses").doc("home").set({ user_id: "ama", recipient_name: "Ama", region: "Ashanti", city: "Kumasi", street: "s", ghana_post_gps: null, landmark: null, instructions: null, is_default: true });
    await db.collection("products").doc("shoe").update({ delivery_type: "custom", delivery_min_minor: 4000 });
  });
  const area = (is_active: boolean) => db.collection("delivery_zones").doc("kw").set({ name: "Kwadaso", region: "Ashanti", fee_minor: 1500, free_zone: "Kumasi core", estimated_period: null, is_active });

  it("charges one fee, worked out from the database", async () => {
    await area(true);
    const r = await deliver();
    expect(order(r.order_id).delivery_fee_minor).toBe(4000);
    expect(r.amount).toBe(2 * 8000 + 4000);
  });
  it("refuses a total the customer was not shown, and a missing area", async () => {
    await area(true);
    await expect(deliver(16000)).rejects.toThrow(/has changed/);
    await expect(deliver(undefined, null)).rejects.toThrow(/delivery area/);
    expect(db.dump<Order>("orders")).toHaveLength(0);
  });
  it("asks for the name of an unlisted area and keeps it on the order", async () => {
    await area(true);
    await db.collection("delivery_zones").doc("kw").update({ name: "Other area in Ashanti" });
    await expect(deliver()).rejects.toThrow(/name of your area/);
    const r = await shop.placeOrder(db, "ama", { checkout_id: crypto.randomUUID(), method: "delivery", pickup_id: null, address_id: "home", zone_id: "kw", area_name: " Denkyemuoso ", items: [{ variantId: SHOE, quantity: 1 }] });
    expect(order(r.order_id).delivery_address).toMatchObject({ area: "Denkyemuoso (Other area in Ashanti)" });
  });
  it("will not deliver a pickup only item", async () => {
    await area(true);
    await db.collection("products").doc("shoe").update({ delivery_type: "pickup_only" });
    await expect(deliver()).rejects.toThrow(/only be collected/);
    expect(db.dump<Order>("orders")).toHaveLength(0);
  });
  it("leaves an unknown fee to be agreed, and records it without touching the payment", async () => {
    await area(false);
    const r = await deliver(16000);
    expect(order(r.order_id).delivery_fee_minor).toBeNull();
    await expect(shop.recordAgreedFee(db, "staff", r.order_id, 100)).rejects.toThrow(/at least/);
    await shop.recordAgreedFee(db, "staff", r.order_id, 4500);
    expect(order(r.order_id)).toMatchObject({ agreed_fee_minor: 4500, total_minor: 16000, delivery_fee_minor: null });
    expect(order(r.order_id).payments[0].amount_minor).toBe(16000);
  });
});
