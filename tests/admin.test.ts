import { beforeEach, describe, expect, it } from "vitest";
import * as catalogue from "../features/admin/catalogue";
import { filterUsers, setRole } from "../features/admin/users";
import { rotate } from "../features/catalogue/product";
import { pageNumbers } from "../features/admin/list";
import { dailySales, filterZones, paginate, purchases } from "../features/admin/queries";
import { bannerSchema, faqSchema, newProductSchema, productSchema, variantSchema, zoneSchema } from "../features/admin/schemas";
import { csv } from "../lib/csv";
import type { Category, Order, Product, Zone } from "../lib/types";
import { fakeFirestore } from "./support/firestore";

const product = { name: "Fan", slug: "", category_id: "", short_description: "", description: "", price_minor: "120.50", sale_price_minor: "",
  availability: "available", ready_from: "", ready_to: "", is_featured: false, status: "draft" } as const;

describe("staff forms", () => {
  it("stores cedis as pesewas", () => {
    expect(productSchema.parse(product).price_minor).toBe(12050);
    expect(zoneSchema.parse({ name: "East", region: "Ashanti", fee_minor: "", estimated_period: "", is_active: true }).fee_minor).toBeNull();
  });
  it("refuses a bad price, a publish without a category and unsafe links", () => {
    expect(productSchema.safeParse({ ...product, sale_price_minor: "200" }).success).toBe(false);
    expect(productSchema.safeParse({ ...product, price_minor: "0" }).success).toBe(false);
    expect(productSchema.safeParse({ ...product, status: "published" }).success).toBe(false);
    const banner = { title: "t", desktop_image_url: "/banners/home.webp", desktop_public_id: "", mobile_image_url: "", mobile_public_id: "", starts_at: "", ends_at: "" };
    for (const link_url of ["javascript:alert(1)", "//evil.example", "http://x.example"]) expect(bannerSchema.safeParse({ ...banner, link_url }).success).toBe(false);
    expect(variantSchema.safeParse({ sku: "A", options: "Size", price_minor: "", sale_price_minor: "", low_stock_at: "3" }).success).toBe(false);
  });
  it("keeps spreadsheet formulas as text", () => {
    expect(csv(["a"], [["=HYPERLINK(1)"], ['say "hi"']])).toBe('"a"\r\n"\'=HYPERLINK(1)"\r\n"say ""hi"""');
  });
});

describe("catalogue changes", () => {
  let db: ReturnType<typeof fakeFirestore>;
  beforeEach(() => { db = fakeFirestore(); });
  const add = (values: object = {}) => catalogue.saveProduct(db, "staff", null, productSchema.parse({ ...product, ...values }));
  const read = (id: string) => db.dump<Product>("products").find((p) => p.id === id)!;

  it("gives a new product one variant and a web address no other product has", async () => {
    const id = await add();
    expect(read(id)).toMatchObject({ slug: "fan", product_variants: [{ sku: "FAN", stock_on_hand: 0 }] });
    await expect(add()).rejects.toThrow(/web address/);
  });

  it("does not publish in bulk without a category", async () => {
    const id = await add();
    expect(await catalogue.bulkProducts(db, "staff", [id], "publish")).toBe(1);
    expect(read(id).status).toBe("draft");
  });

  it("erases a product nobody ordered and archives one somebody did", async () => {
    const sold = await add(), unused = await add({ name: "Lamp" });
    await db.collection("orders").doc("o1").set({ order_items: [{ product_id: sold }] });
    expect((await catalogue.removeProduct(db, "staff", sold)).archived).toBe(true);
    expect((await catalogue.removeProduct(db, "staff", unused)).archived).toBe(false);
    expect(db.dump<Product>("products")).toMatchObject([{ id: sold, status: "archived" }]);
  });

  it("adds a product with its new category, pictures and opening stock in one step", async () => {
    const values = newProductSchema.parse({ name: "Fan", price_minor: "120", sale_price_minor: "", category_id: "", new_category: "Home", availability: "available", quantity: "5",
      ready_from: "", ready_to: "", description: "", is_featured: false, publish: true, images: [{ url: "/banners/a.webp", publicId: "a" }, { url: "/banners/b.webp", publicId: "b" }] });
    const first = await catalogue.createProduct(db, "staff", values), second = await catalogue.createProduct(db, "staff", values);
    expect(read(first)).toMatchObject({ slug: "fan", status: "published", price_minor: 12000, product_variants: [{ stock_on_hand: 5 }] });
    expect(read(first).product_images.map((i) => i.position)).toEqual([0, 1]);
    expect(read(second).slug).toBe("fan-2");
    expect(db.dump("categories")).toHaveLength(1);
    expect(newProductSchema.safeParse({ ...values, price_minor: "" }).success).toBe(false);
  });

  it("reorders categories", async () => {
    for (const name of ["One", "Two"]) await catalogue.saveCategory(db, "staff", null, { name, slug: "", is_active: true, icon_url: "", image_url: "" });
    const two = db.dump<Category>("categories").find((c) => c.name === "Two")!;
    await catalogue.move(db, "categories", two.id, "up");
    expect(db.dump<Category>("categories").sort((a, b) => a.position - b.position).map((c) => c.name)).toEqual(["Two", "One"]);
  });
});

describe("dashboard figures and paging", () => {
  it("adds up verified payments by day", () => {
    const orders = [{ payments: [{ amount_minor: 500, verified_at: "2027-01-03T09:00:00Z" }, { amount_minor: 900, verified_at: null }] },
      { payments: [{ amount_minor: 250, verified_at: "2027-01-03T23:59:00Z" }, { amount_minor: 100, verified_at: "2026-12-01T00:00:00Z" }] }] as unknown as Order[];
    expect(dailySales(orders, 3, new Date("2027-01-03T12:00:00Z"))).toEqual([{ date: "2027-01-01", minor: 0 }, { date: "2027-01-02", minor: 0 }, { date: "2027-01-03", minor: 750 }]);
  });
  it("lists who bought what, paid orders only", () => {
    const order = (status: string, name: string) => ({ payment_status: status, reference: "BY-1", contact_name: name, contact_phone: "+233", contact_email: "a@b.test", order_items: [{ product_id: "p1", product_name: "Fan", sku: "FAN" }] });
    const all = [order("paid", "Ama"), order("pending", "Kofi"), order("refunded", "Esi")] as unknown as Order[];
    expect(purchases(all, {}).map((p) => p.order.contact_name)).toEqual(["Ama", "Esi"]);
    expect(purchases(all, { q: "ama", product: "p1" })).toHaveLength(1);
    expect(purchases(all, { product: "other" })).toEqual([]);
  });
  it("splits a list into pages and shows which rows are on screen", () => {
    const items = Array.from({ length: 23 }, (_, i) => i);
    expect(paginate(items, "3")).toMatchObject({ items: [20, 21, 22], pages: 3, from: 21, to: 23, total: 23 });
    expect(paginate(items, "99").page).toBe(3);
    expect(paginate([], undefined)).toMatchObject({ from: 0, to: 0, pages: 1 });
    expect(pageNumbers(5, 9)).toEqual([1, "gap", 4, 5, 6, "gap", 9]);
    expect(pageNumbers(1, 2)).toEqual([1, 2]);
  });
});

describe("delivery settings", () => {
  const zone = (name: string, region: Zone["region"], is_active = false): Zone => ({ id: name, name, region, fee_minor: null, estimated_period: null, is_active });

  it("finds areas by name, region and whether customers see them", () => {
    const zones = [zone("Ejisu", "Ashanti"), zone("Tema", "Greater Accra", true), zone("Bekwai", "Ashanti", true)];
    expect(filterZones(zones, { region: "Ashanti" }).map((z) => z.name)).toEqual(["Bekwai", "Ejisu"]);
    expect(filterZones(zones, { region: "Ashanti", shown: "no" }).map((z) => z.name)).toEqual(["Ejisu"]);
    expect(filterZones(zones, { q: "tem" }).map((z) => z.name)).toEqual(["Tema"]);
  });

  it("shows only the chosen places", async () => {
    const db = fakeFirestore();
    for (const name of ["a", "b"]) await db.collection("delivery_zones").doc(name).set(zone(name, "Ashanti"));
    await catalogue.showPlaces(db, "delivery_zones", ["a"], true);
    expect(db.dump<Zone>("delivery_zones").map((z) => z.is_active)).toEqual([true, false]);
  });

  it("checks a question before saving it", () => {
    const faq = { topic: "Delivery", question: "Where?", answer: "Ghana.", position: "1", is_published: false };
    expect(faqSchema.parse(faq).position).toBe(1);
    expect(faqSchema.safeParse({ ...faq, answer: " " }).success).toBe(false);
  });
});

describe("users and roles", () => {
  it("lets a role be given to someone else, never to yourself, and records it", async () => {
    const db = fakeFirestore();
    for (const id of ["boss", "ama"]) await db.collection("users").doc(id).set({ full_name: id, email: `${id}@x.test`, phone: null, role: id === "boss" ? "super_admin" : "customer", created_at: "2027-01-01" });
    await setRole(db, "boss", "ama", "admin");
    expect(db.dump<{ id: string; role: string }>("users").find((u) => u.id === "ama")?.role).toBe("admin");
    expect(db.dump("audit_logs")).toHaveLength(1);
    await expect(setRole(db, "boss", "boss", "customer")).rejects.toThrow(/own role/);
    await expect(setRole(db, "boss", "ama", "owner" as never)).rejects.toThrow(/choose a role/);
    await expect(setRole(db, "boss", "nobody", "admin")).rejects.toThrow(/no longer exists/);
    expect(filterUsers(db.dump("users"), { role: "admin" }).map((u) => u.id)).toEqual(["ama"]);
  });
});

describe("home page rotation", () => {
  const items = Array.from({ length: 30 }, (_, i) => ({ id: `p${i}` }));
  it("holds still within a turn and changes with the next", () => {
    expect(rotate(items, 1, 8)).toEqual(rotate(items, 1, 8));
    expect(rotate(items, 2, 8)).not.toEqual(rotate(items, 1, 8));
    expect(new Set(rotate(items, 1, 30)).size).toBe(30);
  });
});
