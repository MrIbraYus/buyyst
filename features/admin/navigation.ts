/** Only pages that exist are listed. `permission` hides the link; the page itself still enforces it. */
export type NavItem = { href: string; label: string; permission: string };
export type NavGroup = { label: string; items: NavItem[] };

const item = (href: string, label: string, permission: string): NavItem => ({ href, label, permission });
const CAT = "catalogue.manage", INV = "inventory.manage", ORD = "orders.manage", MKT = "marketing.manage", SHIP = "shipping.manage";

export const ADMIN_NAV: NavGroup[] = [
  { label: "Overview", items: [item("/admin", "Dashboard", "admin.access")] },
  { label: "Products", items: [item("/admin/products", "All products", CAT), item("/admin/products/new", "Add product", CAT), item("/admin/products/import", "Import CSV", CAT),
    item("/admin/categories", "Categories", CAT), item("/admin/collections", "Collections", CAT), item("/admin/brands", "Brands", CAT), item("/admin/inventory", "Inventory", INV)] },
  { label: "Sales", items: [item("/admin/orders", "All orders", ORD), item("/admin/preorders", "Preorders", ORD), item("/admin/fulfilment", "Fulfilment queue", "fulfilment.manage")] },
  { label: "Customers", items: [item("/admin/customers", "All customers", "customers.view")] },
  { label: "Store management", items: [item("/admin/banners", "Promotional banners", MKT), item("/admin/pickup-locations", "Pickup locations", SHIP), item("/admin/shipping", "Delivery fees", SHIP)] },
  { label: "Communication", items: [item("/admin/support", "Support chats", "support.manage")] },
];

export const SUPER_NAV: NavGroup[] = [
  { label: "Overview", items: [item("/super-admin", "Dashboard", "superadmin.access")] },
  { label: "Store management", items: [item("/admin", "Admin dashboard", "admin.access"), item("/admin/support", "Support chats", "support.manage")] },
  { label: "User management", items: [item("/super-admin/users", "All users", "roles.manage"), item("/super-admin/live-users", "Online users", "system.view"),
    item("/super-admin/staff", "Staff", "roles.manage"), item("/super-admin/roles", "Roles and permissions", "roles.manage")] },
  { label: "Monitoring", items: [item("/super-admin/audit-logs", "Activity logs", "audit.view")] },
  { label: "Settings", items: [item("/super-admin/business", "Business and policies", "settings.manage"), item("/super-admin/settings", "Platform settings", "settings.manage")] },
];

export const QUICK_CREATE: NavItem[] = [item("/admin/products/new", "Product", CAT), item("/admin/categories/new", "Category", CAT),
  item("/admin/collections/new", "Collection", CAT), item("/admin/banners/new", "Banner", MKT)];

/** The most specific link containing the current path. */
export function activeHref(pathname: string, groups: NavGroup[]): string | undefined {
  return groups.flatMap((g) => g.items.map((i) => i.href))
    .filter((h) => pathname === h || (h !== "/admin" && h !== "/super-admin" && pathname.startsWith(`${h}/`)))
    .sort((a, b) => b.length - a.length)[0];
}
