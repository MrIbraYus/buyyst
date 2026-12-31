import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createDb } from "./setup";

let db: PGlite, staff: string, variant: string, zone: string;
const buyers: string[] = [], orders: string[] = [];
const one = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];
const call = (user: string, sql: string, params: unknown[]) => as(db, "authenticated", user, () => one<{ r: unknown }>(sql, params));
const arrive = async (n: number) => (await call(staff, "select record_arrival($1, $2) as r", [variant, n])).r;
const items = async () => (await db.query("select allocated_quantity, preorder_stage from order_items i join orders o on o.id = i.order_id order by o.created_at")).rows;
const notices = async (user: string) => (await db.query<{ title: string }>("select title from notifications where user_id = $1 order by created_at, title", [user])).rows.map((r) => r.title);

beforeAll(async () => {
  db = await createDb();
  const user = async (email: string) => (await one<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email])).id;
  staff = await user("staff@example.test");
  await db.query("insert into user_roles (user_id, role_id) select $1, id from roles where key = 'admin'", [staff]);
  const product = (await one<{ id: string }>("insert into products (title, slug, status) values ('Bag', 'bag', 'published') returning id")).id;
  variant = (await one<{ id: string }>("insert into product_variants (product_id, sku, price_minor, availability, expected_arrival_from) values ($1, 'C', 1000, 'preorder', '2027-02-01') returning id", [product])).id;
  zone = (await one<{ id: string }>("insert into delivery_zones (region, name, fee_minor) values ('Ashanti', 'Kumasi', 0) returning id")).id;
  // Twenty paid units: 8, then 6, then 6.
  for (const [n, quantity] of [8, 6, 6].entries()) {
    buyers.push(await user(`b${n}@example.test`));
    const placed = (await call(buyers[n], "select place_order($1) as r", [JSON.stringify({ items: [{ variant_id: variant, quantity }], method: "delivery", zone_id: zone, name: "A", phone: "+233241234567", address: { region: "Ashanti" } })])).r as { order_id: string; reference: string; total_minor: number };
    orders.push(placed.order_id);
    await db.query("select confirm_payment($1, $2, 'GHS', 'card')", [placed.reference, placed.total_minor]);
  }
}, 60_000);

describe("preorder arrivals", () => {
  it("is staff only and will not mark unarrived goods available", async () => {
    await expect(call(buyers[0], "select record_arrival($1, 1) as r", [variant])).rejects.toThrow(/not allowed/);
    const item = (await one<{ id: string }>("select id from order_items where order_id = $1", [orders[0]])).id;
    await expect(call(staff, "select set_preorder_stage($1, 'available', '')", [item])).rejects.toThrow(/record the arrival/);
    await expect(call(staff, "select set_order_status($1, 'ready_for_delivery', '')", [orders[0]])).rejects.toThrow(/not arrived/);
  });

  it("tells every waiting customer when the date changes, and keeps the old date", async () => {
    expect((await call(staff, "select set_preorder_date($1, '2027-03-01', null, 'Shipping delay') as r", [variant])).r).toBe(3);
    expect(await one("select count(*)::int as n from preorder_date_history where previous_from = '2027-02-01' and new_from = '2027-03-01' and actor = $1", [staff])).toEqual({ n: 3 });
    expect(await notices(buyers[2])).toContain("New expected date");
  });

  it("allocates 12 of 20 units to the oldest orders only", async () => {
    expect(await arrive(12)).toEqual({ allocated: 12, completed: 1, to_stock: 0 });
    expect(await items()).toEqual([
      { allocated_quantity: 8, preorder_stage: "available" },
      { allocated_quantity: 4, preorder_stage: "payment_confirmed" },
      { allocated_quantity: 0, preorder_stage: "payment_confirmed" },
    ]);
    expect(await notices(buyers[0])).toContain("Product now available");
    expect(await notices(buyers[1])).toContain("Part of your preorder has arrived");
    expect(await notices(buyers[2])).not.toContain("Product now available");
  });

  it("puts surplus into stock and lets the order move on", async () => {
    expect(await arrive(10)).toEqual({ allocated: 8, completed: 2, to_stock: 2 });
    expect(await one("select on_hand from inventory where variant_id = $1", [variant])).toEqual({ on_hand: 2 });
    await call(staff, "select set_order_status($1, 'ready_for_delivery', 'Calling you today')", [orders[0]]);
    await call(staff, "select set_order_status($1, 'completed', '')", [orders[0]]);
    await expect(call(staff, "select set_order_status($1, 'processing', '')", [orders[0]])).rejects.toThrow(/closed/);
    await expect(call(staff, "select set_order_status($1, 'cancelled', '')", [orders[1]])).rejects.toThrow(/paid order/);
  });
});
