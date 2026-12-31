import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createDb } from "./setup";

let db: PGlite, admin: string, shopper: string, category: string;
const one = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0];
const save = (user: string, p: object) => as(db, "authenticated", user, async () => (await one<{ r: { id: string; note: string | null } }>("select save_product($1) as r", [JSON.stringify(p)])).r);
const option = { price_minor: 2500, availability: "in_stock", stock: 5, stock_before: 0 };
const base = { product: { title: "Desk Lamp", item_condition: "new" }, variants: [option], status: "published" };

beforeAll(async () => {
  db = await createDb();
  const user = async (email: string) => (await one<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email])).id;
  admin = await user("a@example.test");
  shopper = await user("s@example.test");
  await db.query("insert into user_roles (user_id, role_id) select $1, id from roles where key = 'admin'", [admin]);
  category = (await one<{ id: string }>("insert into categories (name, slug) values ('Home', 'home') returning id")).id;
}, 60_000);

describe("product editor", () => {
  it("keeps the work and says what publishing still needs", async () => {
    const saved = await save(admin, base);
    expect(saved.note).toMatch(/a category/);
    expect(await one("select status, slug from products where id = $1", [saved.id])).toEqual({ status: "draft", slug: "desk-lamp" });
    expect(await one("select i.on_hand from inventory i join product_variants v on v.id = i.variant_id where v.product_id = $1", [saved.id])).toEqual({ on_hand: 5 });
  });

  it("publishes a complete product and applies stock as a change", async () => {
    const image = { url: "https://res.cloudinary.com/x/image/upload/a.jpg" };
    const saved = await save(admin, { ...base, categories: [category], images: [image] });
    expect(saved.note).toBeNull();
    const variant = (await one<{ id: string }>("select id from product_variants where product_id = $1", [saved.id])).id;
    const picture = (await one<{ id: string }>("select id from product_images where product_id = $1", [saved.id])).id;
    // One unit sells while the editor still shows 5; raising the number to 8 must give 7, not 8.
    await db.query("update inventory set on_hand = 4 where variant_id = $1", [variant]);
    await save(admin, { ...base, id: saved.id, categories: [category], images: [{ ...image, id: picture }], variants: [{ ...option, id: variant, stock: 8, stock_before: 5 }] });
    expect(await one("select on_hand from inventory where variant_id = $1", [variant])).toEqual({ on_hand: 7 });
    expect(await one("select count(*)::int as n from product_images where product_id = $1", [saved.id])).toEqual({ n: 1 });
  });

  it("is closed to customers and cannot take another product's option", async () => {
    await expect(save(shopper, base)).rejects.toThrow(/not allowed/);
    const other = await save(admin, { ...base, status: "draft" });
    const variant = (await one<{ id: string }>("select id from product_variants where product_id = $1", [other.id])).id;
    await expect(save(admin, { ...base, variants: [{ ...option, id: variant }] })).rejects.toThrow(/another product/);
  });
});
