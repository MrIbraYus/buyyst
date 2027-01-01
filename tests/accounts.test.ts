import { describe, expect, it } from "vitest";
import { addressSchema, profileSchema } from "../features/account/schemas";
import { registerSchema } from "../features/auth/schemas";
import { passwordStrength } from "../lib/password";
import { normalisePhone } from "../lib/phone";
import { safeNext } from "../lib/redirect";

describe("redirect after sign-in", () => {
  it("keeps paths on this site and drops everything else", () => {
    expect(safeNext("/checkout?step=2")).toBe("/checkout?step=2");
    for (const bad of ["//evil.example", "https://evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)", "", undefined, ["/a"]]) {
      expect(safeNext(bad), String(bad)).toBe("/account");
    }
  });
});

describe("account details", () => {
  it("stores Ghanaian numbers in international form", () => {
    for (const typed of ["024 083 2129", "+233 24 083 2129", "233240832129"]) expect(normalisePhone(typed)).toBe("+233240832129");
  });

  it("requires a phone number and ignores any role sent with a sign-up", () => {
    const form = { full_name: "Ama Mensah", email: " AMA@Example.test ", password: "long-enough", confirm_password: "long-enough", phone: "0240832129", role: "super_admin" };
    expect(registerSchema.parse(form)).toEqual({ full_name: "Ama Mensah", email: "ama@example.test", password: "long-enough", confirm_password: "long-enough", phone: "+233240832129" });
    expect(registerSchema.safeParse({ ...form, confirm_password: "long-enougj" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...form, phone: "12" }).success).toBe(false);
  });

  it("turns empty optional fields into nothing", () => {
    expect(profileSchema.parse({ full_name: "Ama", phone: "0240832129", whatsapp: "", alt_phone: "", preferred_pickup_id: "" }))
      .toMatchObject({ whatsapp: null, alt_phone: null, preferred_pickup_id: null });
    const address = { recipient_name: "Ama", region: "Ashanti", city: "Kumasi", street: "1 High St", ghana_post_gps: "", landmark: "", instructions: "", is_default: false };
    expect(addressSchema.parse(address)).toMatchObject({ ghana_post_gps: null, landmark: null });
    expect(addressSchema.safeParse({ ...address, region: "Atlantis" }).success).toBe(false);
  });
});

describe("password strength", () => {
  it("rates short and repetitive passwords low and varied long ones high", () => {
    expect(passwordStrength("abc").label).toBe("Too short");
    expect(passwordStrength("aaaaaaaaaaaaaaaa").label).toBe("Weak");
    expect(passwordStrength("abcdefgh").label).toBe("Weak");
    expect(passwordStrength("Abcdefg1").label).toBe("Good");
    expect(passwordStrength("Abcdefg1!xyz").label).toBe("Strong");
  });
});
