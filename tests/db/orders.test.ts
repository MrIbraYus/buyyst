import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createDb } from "./setup";

let db: PGlite, buyer: string, other: string, stocked: string, pre: string, zone: string;
const one = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];
type Placed = { order_id: string; reference: string; total_minor: number };
const place = (user: string, items: [string, number][], extra: object = {}) => as(db, "authenticated", user, async () =>
  (await one<{ r: Placed }>("select place_order($1) as r", [JSON.stringify({ items: items.map(([variant_id, quantity]) => ({ variant_id, quantity, unit_price_minor: 1 })),
    method: "delivery", zone_id: zone, name: "Ama", phone: "+233241234567", address: { region: "Ashanti" }, ...extra })])).r);
const confirm = async (reference: string, amount: number) => (await one<{ r: string }>("select confirm_payment($1, $2, 'GHS', 'card') as r", [reference, amount])).r;
const stock = () => one("select on_hand, reserved from inventory where variant_id = $1", [stocked]);

beforeAll(async () => {
  db = await createDb();
  const user = async (email: string) => (await one<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email])).id;
  buyer = await user("b@example.test");
  other = await user("o@example.test");
  const product = (await one<{ id: string }>("insert into products (title, slug, status) values ('Lamp', 'lamp', 'published') returning id")).id;
  const variant = async (sku: string, availability: string, limit: number | null) => (await one<{ id: string }>(
    "insert into product_variants (product_id, sku, price_minor, availability, preorder_limit, expected_arrival_from) values ($1, $2, 1000, $3, $4, '2027-02-01') returning id",
    [product, sku, availability, limit])).id;
  stocked = await variant("A", "in_stock", null);
  pre = await variant("B", "preorder", 5);
  await db.query("insert into inventory (variant_id, on_hand) values ($1, 3)", [stocked]);
  zone = (await one<{ id: string }>("insert into delivery_zones (region, name, fee_minor) values ('Ashanti', 'Kumasi', 1500) returning id")).id;
}, 60_000);

describe("orders and payments", () => {
  it("prices on the server, holds stock and refuses overselling", async () => {
    const order = await place(buyer, [[stocked, 2], [pre, 1]]);
    expect(order.total_minor).toBe(4500);
    expect(await stock()).toEqual({ on_hand: 3, reserved: 2 });
    await expect(place(other, [[stocked, 2]])).rejects.toThrow(/not enough stock/);
    await expect(place(other, [[pre, 5]])).rejects.toThrow(/preorder limit/);
    await expect(place(other, [[stocked, 1]], { address: { region: "Volta" } })).rejects.toThrow(/delivery area/);
  });

  it("marks paid once, only for the exact amount, and only from the server", async () => {
    const order = await one<Placed>("select id as order_id, reference, total_minor::int from orders where user_id = $1", [buyer]);
    await expect(as(db, "authenticated", buyer, () => confirm(order.reference, 4500))).rejects.toThrow(/permission denied/);
    expect(await confirm(order.reference, 100)).toBe("mismatch");
    expect(await one("select status from orders where id = $1", [order.order_id])).toEqual({ status: "awaiting_payment" });
    expect(await confirm(order.reference, 4500)).toBe("paid");
    expect(await confirm(order.reference, 4500)).toBe("already");
    expect(await stock()).toEqual({ on_hand: 1, reserved: 0 });
    expect(await one("select preorder_count from product_variants where id = $1", [pre])).toEqual({ preorder_count: 1 });
    expect(await one("select count(*)::int as n from notifications where user_id = $1", [buyer])).toEqual({ n: 1 });
    expect(await as(db, "authenticated", other, () => one("select count(*)::int as n from orders"))).toEqual({ n: 0 });
  });

  it("releases the hold when a payment fails", async () => {
    const order = await place(other, [[stocked, 1]]);
    await db.query("select fail_payment($1)", [order.reference]);
    expect(await stock()).toEqual({ on_hand: 1, reserved: 0 });
    expect(await one("select status from orders where id = $1", [order.order_id])).toEqual({ status: "cancelled" });
  });
});
