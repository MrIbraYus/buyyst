import { describe, expect, it } from "vitest";
import { shopParams } from "../features/catalogue/params";
import { availabilityOf, priceOf } from "../features/catalogue/product";

const variant = (stock: number, price: number | null = null, sale: number | null = null) =>
  ({ stock_available: stock, price_minor: price, sale_price_minor: sale, is_active: true });

describe("price and stock rules", () => {
  it("uses a variant's own price, sale included, before the product's", () => {
    const product = { price_minor: 1000, sale_price_minor: 800 };
    expect(priceOf(product)).toEqual({ now: 800, was: 1000 });
    expect(priceOf(product, variant(1))).toEqual({ now: 800, was: 1000 });
    expect(priceOf(product, variant(1, 1500))).toEqual({ now: 1500, was: null });
  });

  it("marks stocked products with nothing left as out of stock, but not pre-orders", () => {
    expect(availabilityOf({ availability: "available" }, [variant(0)])).toBe("out_of_stock");
    expect(availabilityOf({ availability: "available" }, [variant(0), variant(2)])).toBe("available");
    expect(availabilityOf({ availability: "preorder" }, [variant(0)])).toBe("preorder");
    expect(availabilityOf({ availability: "preorder" }, [])).toBe("out_of_stock");
  });
});

describe("shop address filters", () => {
  it("ignores values it cannot read", () => {
    expect(shopParams.parse({ sort: "drop table", page: "-3", min: "abc", availability: "x" })).toEqual({ sort: "newest", page: 1 });
  });
});
