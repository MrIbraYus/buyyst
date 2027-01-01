import { describe, expect, it } from "vitest";
import { deliveryBadge, quoteDelivery, usualFee, type DeliveryLine } from "../lib/delivery";

const kwadaso = { fee_minor: 1500, free_zone: "Kumasi core" };
const ejisu = { fee_minor: 3500, free_zone: null };
const standard: DeliveryLine = { type: "standard" }, free: DeliveryLine = { type: "free_kumasi" };
const custom = (minimum: number): DeliveryLine => ({ type: "custom", minimum });
const fee = (area: typeof ejisu | typeof kwadaso | null, lines: DeliveryLine[]) => quoteDelivery("delivery", area, lines).fee;

describe("one delivery charge per order", () => {
  it("follows the agreed examples", () => {
    expect(fee(kwadaso, [standard])).toBe(1500);
    expect(fee(kwadaso, [free, free])).toBe(0);
    expect(fee(kwadaso, [free, standard])).toBe(1500);
    expect(fee(kwadaso, [custom(4000), custom(5500)])).toBe(5500);
    expect(fee(ejisu, [free])).toBe(3500);
    expect(fee(kwadaso, [custom(1000)])).toBe(1500);
  });
  it("treats an item with no setting as standard", () => expect(fee(kwadaso, [{}])).toBe(1500));
  it("charges nothing for pickup", () => expect(quoteDelivery("pickup", null, [custom(4000)]).fee).toBe(0));
  it("never calls an unknown fee free", () => {
    expect(quoteDelivery("delivery", null, [free])).toEqual({ fee: null, reason: "agreed", minimum: null });
    expect(quoteDelivery("delivery", { fee_minor: null, free_zone: null }, [custom(4000)])).toEqual({ fee: null, reason: "agreed", minimum: 4000 });
  });
});

describe("free nationwide and pickup only", () => {
  const nationwide: DeliveryLine = { type: "free_nationwide" }, collect: DeliveryLine = { type: "pickup_only" };
  it("charges nothing anywhere when every item is free nationwide", () => {
    expect(fee(ejisu, [nationwide])).toBe(0);
    expect(fee(null, [nationwide])).toBe(0);
    expect(fee(kwadaso, [nationwide, free])).toBe(0);
    expect(fee(ejisu, [nationwide, free])).toBe(3500);
    expect(fee(kwadaso, [nationwide, standard])).toBe(1500);
  });
  it("never delivers a pickup only item", () => {
    expect(quoteDelivery("delivery", kwadaso, [standard, collect])).toEqual({ fee: null, reason: "pickup_only", minimum: null });
    expect(quoteDelivery("pickup", null, [collect]).fee).toBe(0);
  });
  it("gives a usual range only where both amounts are set, never below a large item's fee", () => {
    const rates = { ashanti_from_minor: 4000, ashanti_to_minor: 5500 };
    expect(usualFee("Ashanti", rates)).toEqual([4000, 5500]);
    expect(usualFee("Ashanti", rates, 8500)).toEqual([8500, 8500]);
    expect(usualFee("Volta", rates)).toBeNull();
  });
  it("promises Kumasi delivery only while a free area is on show", () => {
    expect(deliveryBadge("free_kumasi", false)).toBeNull();
    expect(deliveryBadge("free_nationwide", false)).toBe("Free nationwide delivery");
  });
});
