import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { RESOURCES } from "@/features/admin/resources";
import { as, createDb } from "./setup";

let db: PGlite;
let owner: string, customer: string, variant: string;
const one = async <T>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];

beforeAll(async () => {
  db = await createDb();
  const user = async (email: string) => (await one<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email])).id;
  owner = await user("o@example.test");
  customer = await user("c@example.test");
  await db.query("insert into user_roles (user_id, role_id) select $1, id from roles where key = 'super_admin'", [owner]);
  await db.exec("insert into products (slug, title) values ('p', 'P')");
  variant = (await one<{ id: string }>("insert into product_variants (product_id, sku, price_minor) select id, 'S', 100 from products returning id")).id;
}, 60_000);

describe("admin screens match the schema", () => {
  it.each(Object.entries(RESOURCES))("%s: every column exists and staff may read it", async (_, r) => {
    const list = [r.idColumn ?? "id", r.order.column, ...r.columns.map((c) => c.key), ...(r.filters ?? []).map((f) => f.column), ...Object.keys(r.filter ?? {}), ...(r.search ? [r.search] : []), ...(r.dateColumn ? [r.dateColumn] : [])];
    const select = (names: string[], table: string) => as(db, "authenticated", owner, () => db.query(`select ${[...new Set(names)].join(",")} from ${table}`));
    await expect(select(list, r.listTable ?? r.table)).resolves.toBeDefined();
    if (r.fields) await expect(select(r.fields.map((f) => f.name), r.table)).resolves.toBeDefined();
  });
});

describe("admin operations", () => {
  const adjust = (uid: string, delta: number) => as(db, "authenticated", uid, () => db.query("select adjust_stock($1, $2, 'test')", [variant, delta]));
  it("adjusts stock atomically and records the movement", async () => {
    await adjust(owner, 5);
    await expect(adjust(owner, -6)).rejects.toThrow(/check constraint/);
    expect(await one("select on_hand, (select count(*)::int from inventory_movements) as moves from inventory")).toEqual({ on_hand: 5, moves: 1 });
  });
  it("refuses customers", async () => {
    await expect(adjust(customer, 1)).rejects.toThrow(/not allowed/);
    await expect(as(db, "authenticated", customer, () => db.query("select set_user_status($1, 'suspended')", [owner]))).rejects.toThrow(/not allowed/);
  });
  it("audits staff changes and keeps price history", async () => {
    await as(db, "authenticated", owner, () => db.query("update product_variants set price_minor = 150 where id = $1", [variant]));
    expect(await one("select old_minor::int, new_minor::int from price_history")).toEqual({ old_minor: 100, new_minor: 150 });
    expect(await one("select actor, action from audit_logs where resource = 'product_variants'")).toEqual({ actor: owner, action: "update" });
  });
  it("suspends an account", async () => {
    await as(db, "authenticated", owner, () => db.query("select set_user_status($1, 'suspended')", [customer]));
    expect(await one("select status from profiles where id = $1", [customer])).toEqual({ status: "suspended" });
  });
});
