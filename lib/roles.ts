/** The one definition of who may do what. Every server page and action checks it. */
export const PERMISSIONS = [
  "catalogue.manage", "inventory.manage", "orders.manage", "preorders.manage", "banners.manage",
  "support.manage", "settings.manage", "business.manage", "users.view", "roles.manage", "accounts.suspend", "audit.view",
] as const;
export type Permission = (typeof PERMISSIONS)[number];
export type Role = "customer" | "admin" | "super_admin";

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  customer: [],
  admin: ["catalogue.manage", "inventory.manage", "orders.manage", "preorders.manage", "banners.manage", "support.manage", "settings.manage"],
  super_admin: PERMISSIONS,
};
