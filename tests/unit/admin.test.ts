import { describe, expect, it } from "vitest";
import { arrivalStatus } from "@/features/account/preorder";
import { dateRange, fromMinor, parseCsv, parseFields, slugify, toMinor } from "@/features/admin/parse";
import { applyFilters, pageNumbers, parseListParams, toCsv, toSearch } from "@/features/admin/query";
import { RESOURCES } from "@/features/admin/resources";
import { summariseCart, type PricedLine } from "@/features/cart/totals";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  return data;
};

describe("money input", () => {
  it("parses without floating point", () => {
    expect([toMinor("25"), toMinor("25.5"), toMinor("1,250.05"), toMinor("0.29")]).toEqual([2500, 2550, 125005, 29]);
    expect([toMinor("-1"), toMinor("1.234"), toMinor("abc")]).toEqual([null, null, null]);
    expect(fromMinor(125005)).toBe("1250.05");
  });
});

describe("admin form parsing", () => {
  const banner = RESOURCES.banners.fields!;
  const valid = { title: "T", alt: "A", desktop_image_url: "/a.png", href: "/shop", placement: "home_primary", interval_ms: "5000", sort_order: "0", starts_at: "2027-01-01T09:30" };
  it("converts types and stores Accra time as UTC", () => {
    const { row, errors } = parseFields(banner, form(valid), true);
    expect(errors).toEqual([]);
    expect(row).toMatchObject({ interval_ms: 5000, starts_at: "2027-01-01T09:30:00Z", is_visible: false, ends_at: null });
  });
  it.each([["href", "//evil.example"], ["href", "https://evil.example"], ["desktop_image_url", "https://evil.example/a.png"], ["placement", "popup"]])("rejects %s = %s", (name, value) =>
    expect(parseFields(banner, form({ ...valid, [name]: value }), true).errors).toHaveLength(1));
  it("ignores create-only fields when editing", () => {
    expect(parseFields(RESOURCES.variants.fields!, form({ sku: "a", price_minor: "1", availability: "in_stock", product_id: "x" }), false).row).not.toHaveProperty("product_id");
  });
});

describe("imports and dates", () => {
  it("reads quoted CSV", () => expect(parseCsv('title,price\r\n"Lamp, ""big""",5\n\n')).toEqual([["title", "price"], ['Lamp, "big"', "5"]]));
  it("makes safe slugs", () => expect(slugify("  Café Lamp (LED) #2 ")).toBe("cafe-lamp-led-2"));
  it("computes dashboard ranges", () => {
    const now = new Date("2026-12-31T15:00:00Z");
    expect(dateRange("today", now)).toEqual(["2026-12-31T00:00:00.000Z", "2027-01-01T00:00:00.000Z"]);
    expect(dateRange("7d", now)[0]).toBe("2026-12-25T00:00:00.000Z");
    expect(dateRange("month", now)[0]).toBe("2026-12-01T00:00:00.000Z");
    expect(dateRange("custom", now, "2026-01-02", "2026-01-01")[0]).toBe("2026-12-25T00:00:00.000Z");
  });
});

describe("preorder countdown", () => {
  it("never claims arrival because a date passed", () => {
    expect(arrivalStatus("dispatched", "2026-12-01", null, "2026-12-31")).toBe("Delayed: awaiting update");
    expect(arrivalStatus("dispatched", "2027-01-02", null, "2026-12-31")).toBe("2 days to expected arrival");
    expect(arrivalStatus("arrived_in_ghana", "2027-01-02", null, "2026-12-31")).toBe("Arrived in Ghana");
    expect(arrivalStatus(null, null, null, "2026-12-31")).toBe("Arrival date to be confirmed");
  });
});

describe("cart totals", () => {
  const item = (variantId: string, availability: PricedLine["availability"], unitMinor: number): PricedLine => ({ variantId, availability, unitMinor, slug: "s", title: "t", label: "", image: null });
  it("groups mixed carts and totals only purchasable, unsaved lines", () => {
    const cart = summariseCart(
      [{ variantId: "a", quantity: 2 }, { variantId: "b", quantity: 1 }, { variantId: "c", quantity: 1 }, { variantId: "gone", quantity: 1 }, { variantId: "d", quantity: 500, saved: true }],
      [item("a", "in_stock", 100), item("b", "preorder", 50), item("c", "out_of_stock", 999), item("d", "in_stock", 1)]);
    expect([cart.ready.length, cart.preorder.length, cart.unavailable.length, cart.saved.length]).toEqual([1, 1, 2, 1]);
    expect(cart.subtotalMinor).toBe(250);
    expect(cart.saved[0].quantity).toBe(99);
  });
});

describe("list parameters", () => {
  const products = RESOURCES.products;
  it("accepts only configured columns, filters and page sizes", () => {
    const p = parseListParams(products, { sort: "password", size: "9999", f_status: "nope", f_availability: "preorder", page: "-3", from: "yesterday" });
    expect(p).toMatchObject({ sort: "created_at", ascending: false, size: 25, page: 1, from: "", filters: { availability: "preorder" } });
  });
  it("round-trips through the URL", () => {
    const p = parseListParams(products, { q: "lamp", sort: "price_minor", dir: "desc", page: "3", size: "50", f_status: "draft" });
    expect(parseListParams(products, Object.fromEntries(new URLSearchParams(toSearch(p))))).toEqual(p);
  });
  it("offers first, nearby and last pages", () => expect(pageNumbers(10, 50)).toEqual([1, 8, 9, 10, 11, 12, 50]));
  it("escapes CSV and neutralises formulas", () => expect(toCsv([['=HYPERLINK("x")', "a,b", -5, null]])).toBe('"\'=HYPERLINK(""x"")","a,b","-5",""'));
  it("reads specifications and tags", () => {
    const fields = RESOURCES.products.fields!.filter((f) => ["tags", "specifications"].includes(f.name));
    expect(parseFields(fields, form({ tags: "a, b, a", specifications: "Material: Steel\nSize: 10:1" }), true).row).toEqual({ tags: ["a", "b"], specifications: { Material: "Steel", Size: "10:1" } });
    expect(parseFields(fields, form({ specifications: "no colon" }), true).errors).toHaveLength(1);
  });
});

describe("range and table filters", () => {
  const products = RESOURCES.products;
  it("accepts amounts, dates and ids only", () => {
    const p = parseListParams(products, { "f_price_minor.min": "10", "f_price_minor.max": "abc", "f_expected_arrival.from": "2027-01-01", f_brand_id: "x", f_category_ids: "11111111-1111-4111-8111-111111111111" });
    expect(p.filters).toEqual({ "price_minor.min": "10", "expected_arrival.from": "2027-01-01", category_ids: "11111111-1111-4111-8111-111111111111" });
  });
  it("sends money as pesewas", () => {
    const calls: unknown[] = [];
    const builder: Record<string, unknown> = {};
    for (const name of ["eq", "in", "ilike", "contains", "gte", "lte", "lt"]) builder[name] = (...args: unknown[]) => (calls.push([name, ...args]), builder);
    applyFilters(builder, products, parseListParams(products, { "f_price_minor.min": "10.50" }));
    expect(calls).toEqual([["gte", "price_minor", 1050]]);
  });
});

describe("map field", () => {
  const fields = RESOURCES["pickup-locations"].fields!.filter((f) => f.name === "map_embed_url");
  const parse = (value: string) => { const form = new FormData(); form.set("map_embed_url", value); return parseFields(fields, form, true); };
  it("keeps the address from Google's embed code and refuses other sites", () => {
    expect(parse('<iframe src="https://www.google.com/maps/embed?pb=!1m1" width="600"></iframe>').row.map_embed_url).toBe("https://www.google.com/maps/embed?pb=!1m1");
    expect(parse('<iframe src="https://evil.example/x"></iframe>').errors).toHaveLength(1);
  });
});

describe("after arrival", () => {
  it("replaces the countdown", () => {
    expect(arrivalStatus("available", "2027-02-01", null, "2026-12-31")).toBe("Product now available");
    expect(arrivalStatus("fulfilled", "2027-02-01", null, "2026-12-31")).toBe("Completed");
  });
});
