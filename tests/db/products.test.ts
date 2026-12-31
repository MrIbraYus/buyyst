import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createDb } from "./setup";

let db: PGlite;
let staff: string, customer: string, category: string;
const one = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];
const asStaff = <T = Record<string, unknown>>(sql: string, params: unknown[] = []) => as(db, "authenticated", staff, () => one<T>(sql, params));
type Result = { r: { done: number; skipped: { title: string; reason: string }[] } };
const bulk = async (ids: string[], action: string, value: string | null = null, uid = staff) =>
  (await as(db, "authenticated", uid, () => one<Result>("select bulk_product_action($1, $2, $3) as r", [ids, action, value]))).r;

async function product(slug: string, price = 1000, availability = "out_of_stock") {
  const id = (await one<{ id: string }>("insert into products (slug, title, description) values ($1, $1, 'Text') returning id", [slug])).id;
  await db.query("insert into product_variants (product_id, sku, price_minor, availability) values ($1, $2, $3, $4)", [id, `${slug}-1`, price, availability]);
  return id;
}
const complete = async (id: string) => {
  await db.query("insert into product_categories values ($1, $2)", [id, category]);
  await db.query("insert into product_images (product_id, url) values ($1, '/a.png')", [id]);
};

beforeAll(async () => {
  db = await createDb();
  const user = async (email: string) => (await one<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email])).id;
  staff = await user("a@example.test");
  customer = await user("c@example.test");
  await db.query("insert into user_roles (user_id, role_id) select $1, id from roles where key = 'admin'", [staff]);
  category = (await one<{ id: string }>("insert into categories (slug, name) values ('c', 'C') returning id")).id;
}, 60_000);

describe("publishing rules", () => {
  it("names everything that is missing", async () => {
    const id = await product("bare", 0, "preorder");
    await expect(asStaff("update products set status = 'published' where id = $1", [id])).rejects.toThrow(/a category, an image, a price on every variant, an expected arrival date/);
  });
  it("needs local stock for in-stock variants, then publishes", async () => {
    const id = await product("lamp", 1000, "in_stock");
    await complete(id);
    expect((await bulk([id], "publish")).skipped[0].reason).toMatch(/local stock/);
    await db.query("insert into inventory (variant_id, on_hand) select id, 3 from product_variants where product_id = $1", [id]);
    expect(await bulk([id], "publish")).toEqual({ done: 1, skipped: [] });
    expect(await one("select status, published_at is not null as dated from products where id = $1", [id])).toEqual({ status: "published", dated: true });
  });
});

describe("bulk actions", () => {
  it("changes prices exactly and records history", async () => {
    const id = await product("chain", 999);
    await bulk([id], "price_percent", "10");
    expect(await one("select price_minor::int as p, (select count(*)::int from price_history h where h.variant_id = v.id) as h from product_variants v where product_id = $1", [id])).toEqual({ p: 1099, h: 1 });
  });
  it("deletes only what is safe", async () => {
    const [gone, kept] = [await product("gone"), await product("kept")];
    await db.query("insert into inventory_movements (variant_id, delta, reason) select id, 1, 'x' from product_variants where product_id = $1", [kept]);
    const result = await bulk([gone, kept], "delete");
    expect(result.done).toBe(1);
    expect(result.skipped[0]).toMatchObject({ title: "kept" });
    expect(await one("select count(*)::int as n from products where slug in ('gone', 'kept')")).toEqual({ n: 1 });
  });
  it("refuses customers", async () => {
    await expect(bulk([await product("x1")], "archive", null, customer)).rejects.toThrow(/not allowed/);
  });
});

describe("duplicate and list view", () => {
  it("copies as a draft with new SKUs", async () => {
    const id = await product("shoe");
    await complete(id);
    const copy = (await asStaff<{ id: string }>("select duplicate_product($1) as id", [id])).id;
    const row = await asStaff("select status, title, variant_count, image_url, categories from admin_product_list where id = $1", [copy]);
    expect(row).toEqual({ status: "draft", title: "shoe (copy)", variant_count: 1, image_url: "/a.png", categories: "C" });
  });
  it("is searchable by SKU and hides drafts from customers", async () => {
    expect(await asStaff("select count(*)::int as n from admin_product_list where search_text ilike '%shoe-1%'")).toEqual({ n: 2 });
    expect(await as(db, "authenticated", customer, () => one("select count(*)::int as n from admin_product_list where status <> 'published'"))).toEqual({ n: 0 });
    await expect(as(db, "anon", null, () => one("select * from admin_product_list"))).rejects.toThrow(/permission denied/);
  });
});

describe("optional description", () => {
  it("is not one of the things that block publication", async () => {
    const src = await db.query<{ prosrc: string }>("select prosrc from pg_proc where proname = 'publish_problems'");
    expect(src.rows[0].prosrc).not.toContain("a description");
  });
});

describe("list filters", () => {
  it("derives stock level and source, and hides supplier cost from the Admin role", async () => {
    expect(await asStaff("select stock_level, origin, supplier_cost from admin_product_list where slug = 'lamp'")).toEqual({ stock_level: "ok", origin: "manual", supplier_cost: null });
    expect(await asStaff("select count(*)::int as n from admin_product_list where category_ids @> array[$1::uuid]", [category])).toEqual({ n: 3 });
  });
});
