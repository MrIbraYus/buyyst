import { describe, expect, it } from "vitest";
import { addItem, mergeItems } from "../features/cart/items";

const item = (variantId: string, quantity: number) => ({ variantId, quantity });

describe("cart", () => {
  it("adds to an existing line without passing 99", () => {
    expect(addItem([item("a", 98)], "a", 5)).toEqual([item("a", 99)]);
    expect(addItem([item("a", 1)], "b", 2)).toEqual([item("a", 1), item("b", 2)]);
  });

  it("merges a guest cart without doubling", () => {
    const merged = mergeItems([item("a", 2), item("b", 1)], [item("a", 1), item("c", 3)]);
    expect(merged).toEqual([item("a", 2), item("b", 1), item("c", 3)]);
    expect(mergeItems(merged, merged)).toEqual(merged);
  });
});
