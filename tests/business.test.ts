import { describe, expect, it } from "vitest";
import { businessSchema } from "../features/business/schema";
import { INFO_PAGES } from "../features/content/pages";
import { applyText, toText } from "../features/content/text";
import { DEFAULT_SETTINGS, publicBusiness } from "../lib/business";
import { ROLE_PERMISSIONS } from "../lib/roles";

describe("business settings", () => {
  it("keeps registration details from customers until they are published", () => {
    const entered = { legal_name: "Example Ltd", registration_number: "X1" };
    expect(JSON.stringify(publicBusiness(entered))).not.toContain("Example Ltd");
    expect(publicBusiness({ ...entered, show_registration: true }).legal).toEqual([["Registered name", "Example Ltd"], ["Registration number", "X1"]]);
  });
  it("lists only the social accounts that were entered", () => {
    expect(publicBusiness().socials).toEqual([]);
    expect(publicBusiness({ instagram: "https://instagram.com/x" }).socials).toEqual([["Instagram", "https://instagram.com/x"]]);
  });
  it("accepts the defaults and refuses unsafe links", () => {
    expect(businessSchema.safeParse(DEFAULT_SETTINGS).success).toBe(true);
    expect(businessSchema.safeParse({ ...DEFAULT_SETTINGS, map_url: "javascript:alert(1)" }).success).toBe(false);
  });
  it("is for Super Admins only", () => {
    expect(ROLE_PERMISSIONS.super_admin).toContain("business.manage");
    expect(ROLE_PERMISSIONS.admin).not.toContain("business.manage");
  });
});

describe("policy wording", () => {
  it("survives being opened and saved unchanged", () => {
    for (const page of Object.values(INFO_PAGES)) {
      const again = applyText(page, toText(page));
      expect(toText(again)).toEqual(toText(page));
    }
  });
});
