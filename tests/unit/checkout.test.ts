import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkoutSchema } from "@/features/checkout/schema";
import { initialiseTransaction, testKey, validSignature, verifyTransaction } from "@/lib/payments/paystack";

vi.mock("server-only", () => ({}));
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

const details = { full_name: "Ama Mensah", phone: "024 123 4567", region: "Ashanti", city: "Kumasi", area: "Adum", street: "1 Test Road", method: "delivery",
  zone_id: "11111111-1111-4111-8111-111111111111", confirm: "on" };

describe("checkout details", () => {
  it("normalises the phone number and asks for what delivery or pickup needs", () => {
    expect(checkoutSchema.parse(details).phone).toBe("+233241234567");
    expect(checkoutSchema.safeParse({ ...details, phone: "123" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...details, street: "" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...details, confirm: undefined }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...details, method: "pickup", street: "" }).success).toBe(false);
  });
});

describe("Paystack", () => {
  it("never calls Paystack with a live key", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubEnv("PAYSTACK_SECRET_KEY", "sk_live_example");
    expect(testKey()).toBeNull();
    expect(await verifyTransaction("BY-1")).toBeNull();
    expect(await initialiseTransaction({ email: "a@example.test", amount: 1, reference: "BY-1", callback_url: "http://localhost" })).toBeNull();
    expect(validSignature("{}", createHmac("sha512", "sk_live_example").update("{}").digest("hex"))).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("accepts only a correct webhook signature", () => {
    vi.stubEnv("PAYSTACK_SECRET_KEY", "sk_test_example");
    const good = createHmac("sha512", "sk_test_example").update('{"a":1}').digest("hex");
    expect(validSignature('{"a":1}', good)).toBe(true);
    expect(validSignature('{"a":2}', good)).toBe(false);
    expect(validSignature('{"a":1}', null)).toBe(false);
  });
});
