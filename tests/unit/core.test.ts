import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { registerSchema } from "@/features/authentication/schemas";
import { canPurchase, summariseAvailability } from "@/features/catalogue/availability";
import { isProtectedPath, safeNext } from "@/lib/security/redirect";
import { discountPercent, formatMoney } from "@/lib/utilities/money";
import { normalisePhone } from "@/lib/utilities/phone";

describe("money", () => {
  it("formats pesewas as cedis", () => {
    expect([formatMoney(2500), formatMoney(15000), formatMoney(125000)]).toEqual(["GH₵25.00", "GH₵150.00", "GH₵1,250.00"]);
  });
  it("refuses fractional minor units", () => expect(() => formatMoney(10.5)).toThrow(RangeError));
  it("only reports genuine discounts, rounded down", () => {
    expect(discountPercent(6700, 10000)).toBe(33);
    expect(discountPercent(100, 100)).toBeNull();
    expect(discountPercent(100, null)).toBeNull();
  });
});

describe("phone numbers", () => {
  it.each([["024 123 4567", "+233241234567"], ["+233 50 123 4567", "+233501234567"], ["+447911123456", "+447911123456"]])("accepts %s", (input, out) =>
    expect(normalisePhone(input)).toBe(out));
  it.each(["12345", "0141234567", "+23324123456", "abc"])("rejects %s", (input) => expect(normalisePhone(input)).toBeNull());
});

describe("redirect safety", () => {
  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "/\n/evil.example", "javascript:alert(1)", undefined])("rejects %s", (v) =>
    expect(safeNext(v)).toBe("/account"));
  it("keeps internal paths", () => expect(safeNext("/checkout?step=2")).toBe("/checkout?step=2"));
  it("matches protected areas exactly", () => {
    expect(["/admin", "/admin/products", "/super-admin", "/checkout"].every(isProtectedPath)).toBe(true);
    expect(["/", "/shop", "/administrator", "/cart"].some(isProtectedPath)).toBe(false);
  });
});

describe("availability", () => {
  it("shows the most purchasable variant state", () => {
    expect(summariseAvailability(["out_of_stock", "preorder"])).toBe("preorder");
    expect(summariseAvailability(["preorder", "in_stock"])).toBe("in_stock");
    expect(summariseAvailability([])).toBe("out_of_stock");
    expect(canPurchase("coming_soon")).toBe(false);
  });
});

describe("registration", () => {
  const base = { fullName: "Ama Test", email: " AMA@Example.test ", password: "longpassword1", phone: "0241234567" };
  it("normalises email and phone", () => expect(registerSchema.parse(base)).toMatchObject({ email: "ama@example.test", phone: "+233241234567" }));
  it("requires an active phone number", () => expect(registerSchema.safeParse({ ...base, phone: "" }).success).toBe(false));
});

describe("theme contrast (WCAG AA)", () => {
  const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
  const tokens = (selector: string) => Object.fromEntries([...css.split(`${selector} {`)[1].split("}")[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
  const luminance = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const light = tokens(":root");
  const themes = { light, dark: { ...light, ...tokens(".dark") } };
  const pairs = [["foreground", "background"], ["foreground", "surface"], ["muted-foreground", "background"], ["muted-foreground", "muted"],
    ["primary-foreground", "primary"], ["accent-foreground", "accent"], ["danger", "background"], ["forest", "tangerine"], ["forest", "ice"], ["lace", "forest"]];
  for (const [name, theme] of Object.entries(themes)) {
    it.each(pairs)(`${name}: %s on %s`, (fg, bg) => expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5));
  }
});
