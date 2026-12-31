import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createDb } from "./setup";

let db: PGlite;
let alice: string, bob: string, owner: string, staff: string, orderId: string;

const one = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];
const user = async (email: string) =>
  (await one<{ id: string }>("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, { full_name: email, phone: "+233241234567" }])).id;
const grant = (id: string, role: string) => db.query("insert into user_roles (user_id, role_id) select $1, id from roles where key = $2", [id, role]);
const roleId = async (key: string) => (await one<{ id: string }>("select id from roles where key = $1", [key])).id;
/** Escalation attempt with a known role id, as an attacker who learned it would. */
const forceGrant = (uid: string, role: string) => db.query("insert into user_roles (user_id, role_id) values ($1, $2)", [uid, role]);

beforeAll(async () => {
  db = await createDb();
  alice = await user("alice@example.test");
  bob = await user("bob@example.test");
  owner = await user("owner@example.test");
  staff = await user("staff@example.test");
  await grant(owner, "super_admin");
  await grant(staff, "admin");
  await db.exec(`
    insert into products (slug, title, status) values ('live','Test lamp','published'), ('secret','Draft lamp','draft');
    insert into product_variants (product_id, sku, price_minor) select id, 'SKU-' || slug, 1000 from products;
    insert into suppliers (name, platform) values ('Test supplier','other');
    insert into supplier_products (supplier_id, external_id, cost_minor) select id, 'x1', 400 from suppliers;
  `);
  orderId = (await one<{ id: string }>(
    `insert into orders (reference, user_id, subtotal_minor, total_minor, contact_name, contact_phone, contact_email, fulfilment_method, address)
     values ('T-1', $1, 1000, 1000, 'Alice', '+233241234567', 'alice@example.test', 'delivery', '{}') returning id`, [alice])).id;
  await db.query("insert into order_items (order_id, title, unit_price_minor, quantity) values ($1, 'Test lamp', 1000, 1)", [orderId]);
}, 60_000);

describe("schema", () => {
  it("enables RLS on every public table", async () => {
    const { rows } = await db.query("select tablename from pg_tables where schemaname = 'public' and not rowsecurity");
    expect(rows).toEqual([]);
  });
  it("creates a profile for every new auth user", async () => {
    expect(await one("select full_name, phone from profiles where id = $1", [alice])).toEqual({ full_name: "alice@example.test", phone: "+233241234567" });
  });
});

describe("anonymous visitors", () => {
  it("see published products only", async () => {
    const rows = await as(db, "anon", null, async () => (await db.query("select slug from products")).rows);
    expect(rows).toEqual([{ slug: "live" }]);
  });
  it.each(["supplier_products", "suppliers", "orders", "profiles", "inventory", "audit_logs"])("cannot read %s", async (table) => {
    await expect(as(db, "anon", null, () => db.query(`select * from ${table}`))).rejects.toThrow(/permission denied/);
  });
  it("can subscribe to the newsletter but not list subscribers", async () => {
    await as(db, "anon", null, () => db.query("insert into newsletter_subscribers (email) values ('n@example.test')"));
    await expect(as(db, "anon", null, () => db.query("select * from newsletter_subscribers"))).rejects.toThrow(/permission denied/);
  });
});

describe("customers", () => {
  const count = (uid: string, sql: string) => as(db, "authenticated", uid, async () => (await db.query(sql)).rows.length);
  it("see only their own orders", async () => {
    expect(await count(alice, "select * from orders")).toBe(1);
    expect(await count(bob, "select * from orders")).toBe(0);
    expect(await count(bob, "select * from order_items")).toBe(0);
  });
  it("see no supplier costs", async () => {
    expect(await count(alice, "select * from supplier_products")).toBe(0);
  });
  it("cannot write orders, payments or prices", async () => {
    await expect(as(db, "authenticated", alice, () => db.query("update orders set total_minor = 1"))).rejects.toThrow(/permission denied/);
    await as(db, "authenticated", alice, () => db.query("update product_variants set price_minor = 1"));
    expect(await one("select min(price_minor)::int as p from product_variants")).toEqual({ p: 1000 });
  });
  it("cannot change their own status or give themselves a role", async () => {
    await expect(as(db, "authenticated", bob, () => db.query("update profiles set status = 'suspended'"))).rejects.toThrow(/permission denied/);
    const admin = await roleId("admin");
    await expect(as(db, "authenticated", bob, () => forceGrant(bob, admin))).rejects.toThrow(/row-level security/);
  });
});

describe("staff", () => {
  it("admin manages the catalogue but not costs or roles", async () => {
    const slugs = await as(db, "authenticated", staff, async () => (await db.query("select slug from products order by slug")).rows);
    expect(slugs).toHaveLength(2);
    expect(await as(db, "authenticated", staff, async () => (await db.query("select * from supplier_products")).rows)).toEqual([]);
    const superRole = await roleId("super_admin");
    await expect(as(db, "authenticated", staff, () => forceGrant(staff, superRole))).rejects.toThrow(/super admin|row-level security/);
  });
  it("protects the last super admin", async () => {
    await expect(db.query("delete from user_roles where user_id = $1", [owner])).rejects.toThrow(/last active super admin/);
    await expect(db.query("update profiles set status = 'suspended' where id = $1", [owner])).rejects.toThrow(/last active super admin/);
  });
});

describe("integrity", () => {
  it("keeps order snapshots immutable", async () => {
    await expect(db.query("update order_items set unit_price_minor = 1")).rejects.toThrow(/immutable/);
  });
  it("keeps the audit log append-only", async () => {
    await db.query("insert into audit_logs (action, resource) values ('test', 'x')");
    await expect(db.query("delete from audit_logs")).rejects.toThrow(/append-only/);
  });
  it("rejects reserving more stock than exists", async () => {
    await expect(db.query("insert into inventory (variant_id, on_hand, reserved) select id, 1, 2 from product_variants limit 1")).rejects.toThrow(/check constraint/);
  });
  it("rejects a banner link to another site", async () => {
    await expect(db.query("insert into banners (title, alt, desktop_image_url, href) values ('a','a','/a.png','//evil.example')")).rejects.toThrow(/check constraint/);
  });
});
