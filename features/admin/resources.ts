/** Field registry for the admin screens. Row Level Security remains the real boundary. */
export type FieldType = "tags" | "specs" | "text" | "textarea" | "slug" | "int" | "money" | "bool" | "select" | "datetime" | "date" | "path" | "image" | "map" | "position" | "ref" | "email";
export type Field = {
  name: string; label: string; type: FieldType; required?: boolean; options?: string[]; initial?: string;
  /** Stored when left empty (for NOT NULL columns); otherwise null. */
  blank?: string;
  ref?: { table: string; label: string };
  createOnly?: boolean;
};
export type Column = { key: string; label: string; format?: "money" | "date" | "bool" | "text" | "image"; sort?: false; hidden?: boolean };
export type Filter = {
  column: string; label: string; options: [value: string, label: string][];
  /** Default is an exact match on a listed option. */
  kind?: "min" | "max" | "from" | "to" | "contains";
  /** Options read from a table instead of being listed here. */
  source?: { table: string; label: string };
};
export const filterKey = (f: Filter) => (f.kind === "min" || f.kind === "max" || f.kind === "from" || f.kind === "to" ? `${f.column}.${f.kind}` : f.column);
export type BulkAction = { value: string; label: string; input?: "percent" | "date" | "select" | "category" | "collection"; options?: [string, string][]; danger?: boolean };
export type Resource = {
  area: "admin" | "super-admin"; title: string; singular: string; table: string; permission: string;
  columns: Column[]; fields?: Field[]; idColumn?: string; search?: string; order: { column: string; ascending?: boolean };
  filter?: Record<string, string | boolean>; create?: boolean; remove?: boolean; detail?: boolean;
  /** Read-only view used for the list when the screen needs joined data. */
  listTable?: string; filters?: Filter[]; dateColumn?: string; bulk?: BulkAction[];
};

const f = (name: string, label: string, type: FieldType = "text", extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra });
const c = (key: string, label: string, format?: Column["format"]): Column => ({ key, label, format });
const req = { required: true };
const opts = (...values: string[]): [string, string][] => values.map((v) => [v, v.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase())]);
const yesNo = (column: string, label: string): Filter => ({ column, label, options: [["true", "Yes"], ["false", "No"]] });
const PRODUCT_BULK: BulkAction[] = [
  { value: "publish", label: "Publish" }, { value: "unpublish", label: "Unpublish" }, { value: "archive", label: "Archive" }, { value: "restore", label: "Restore from archive" },
  { value: "feature", label: "Mark featured" }, { value: "unfeature", label: "Remove featured" },
  { value: "category", label: "Add to category", input: "category" }, { value: "collection", label: "Add to collection", input: "collection" },
  { value: "price_percent", label: "Change price by %", input: "percent" },
  { value: "availability", label: "Set availability", input: "select", options: opts("in_stock", "preorder", "out_of_stock", "coming_soon") },
  { value: "arrival", label: "Set preorder arrival date", input: "date" }, { value: "delete", label: "Delete", danger: true },
];
const sortOrder = f("sort_order", "Display order", "int", { ...req, initial: "0" });
const newest = { column: "created_at", ascending: false };

export const RESOURCES: Record<string, Resource> = {
  products: {
    area: "admin", title: "Products", singular: "product", table: "products", listTable: "admin_product_list", permission: "catalogue.manage",
    search: "search_text", order: newest, create: true, dateColumn: "created_at", bulk: PRODUCT_BULK,
    columns: [{ key: "image_url", label: "Image", format: "image", sort: false }, c("title", "Name"), c("status", "Status"), c("price_minor", "Price from", "money"),
      { ...c("compare_at_minor", "Original price", "money"), hidden: true }, { ...c("supplier_cost", "Supplier cost"), hidden: true },
      c("availability", "Availability"), c("stock", "Free stock"), { ...c("skus", "SKUs"), hidden: true }, c("categories", "Categories"), { ...c("brand", "Brand"), hidden: true }, { ...c("supplier", "Supplier"), hidden: true },
      { ...c("variant_count", "Variants"), hidden: true }, c("preorder_count", "Preorders"), c("expected_arrival", "Arrival", "date"), { ...c("sold", "Sold"), hidden: true }, { ...c("is_featured", "Featured", "bool"), hidden: true },
      c("created_at", "Added", "date"), { ...c("updated_at", "Updated", "date"), hidden: true }, { ...c("id", "Product ID"), hidden: true }],
    filters: [{ column: "status", label: "Status", options: opts("draft", "pending_review", "published", "hidden", "archived") },
      { column: "availability", label: "Availability", options: opts("in_stock", "preorder", "out_of_stock", "coming_soon", "mixed") }, yesNo("is_featured", "Featured"),
      { column: "category_ids", label: "Category", kind: "contains", options: [], source: { table: "categories", label: "name" } },
      { column: "brand_id", label: "Brand", options: [], source: { table: "brands", label: "name" } },
      { column: "stock_level", label: "Stock", options: [["out", "None free"], ["low", "Low"], ["ok", "In stock"]] },
      { column: "price_minor", label: "Price from GH₵", kind: "min", options: [] }, { column: "price_minor", label: "Price to GH₵", kind: "max", options: [] },
      { column: "expected_arrival", label: "Arrives from", kind: "from", options: [] }, { column: "expected_arrival", label: "Arrives to", kind: "to", options: [] }],
    fields: [f("title", "Product name", "text", req), f("slug", "Web address name", "slug", req), f("short_description", "Short description", "textarea"),
      f("description", "Full description", "textarea", { blank: "" }), f("brand_id", "Brand", "ref", { ref: { table: "brands", label: "name" } }),
      f("item_condition", "Condition", "select", { ...req, options: ["new", "refurbished", "used"], initial: "new" }),
      f("tags", "Tags, separated by commas", "tags"), f("specifications", "Specifications, one per line as Name: value", "specs"),
      f("seo_title", "Search title"), f("seo_description", "Search description", "textarea"),
      f("status", "Status", "select", { ...req, options: ["draft", "pending_review", "published", "hidden", "archived"], initial: "draft" }), f("is_featured", "Featured", "bool")],
  },
  brands: {
    area: "admin", title: "Brands", singular: "brand", table: "brands", permission: "catalogue.manage", search: "name", order: { column: "name" }, create: true, remove: true,
    columns: [c("name", "Name"), c("slug", "Address")],
    fields: [f("name", "Name", "text", req), f("slug", "Web address name", "slug", req)],
  },
  variants: {
    area: "admin", title: "Variants", singular: "variant", table: "product_variants", permission: "catalogue.manage", search: "sku", order: newest, create: true, remove: true,
    columns: [c("sku", "SKU"), c("colour", "Colour"), c("size", "Size"), c("price_minor", "Price", "money"), c("availability", "Availability")],
    fields: [f("product_id", "Product", "ref", { ...req, ref: { table: "products", label: "title" }, createOnly: true }), f("sku", "SKU", "text", req),
      f("colour", "Colour"), f("size", "Size"), f("price_minor", "Price (GH₵)", "money", req), f("compare_at_minor", "Original price (GH₵)", "money"),
      f("availability", "Availability", "select", { ...req, options: ["in_stock", "preorder", "out_of_stock", "coming_soon"] }),
      f("preorder_limit", "Preorder limit (empty = unlimited)", "int"), f("expected_arrival_from", "Expected arrival from", "date"), f("expected_arrival_to", "Expected arrival to", "date"),
      f("preorder_message", "Preorder message", "textarea"), f("preorder_terms", "Preorder terms", "textarea"), f("pickup_available", "Pickup available", "bool", { initial: "on" }), f("is_active", "On sale", "bool", { initial: "on" })],
  },
  images: {
    area: "admin", title: "Product images", singular: "image", table: "product_images", permission: "catalogue.manage", order: { column: "sort_order" }, create: true, remove: true,
    columns: [c("url", "Image"), c("alt", "Description"), c("sort_order", "Order")],
    fields: [f("product_id", "Product", "ref", { ...req, ref: { table: "products", label: "title" }, createOnly: true }), f("url", "Cloudinary image address", "image", req), f("alt", "Description for screen readers", "text", req), sortOrder],
  },
  categories: {
    area: "admin", title: "Categories", singular: "category", table: "categories", permission: "catalogue.manage", search: "name", order: { column: "sort_order" }, create: true, remove: true,
    columns: [c("name", "Name"), c("slug", "Address"), c("is_visible", "Visible", "bool"), c("sort_order", "Order")],
    fields: [f("name", "Name", "text", req), f("slug", "Web address name", "slug", req), f("parent_id", "Parent category", "ref", { ref: { table: "categories", label: "name" } }),
      f("description", "Description", "textarea"), f("image_url", "Artwork address", "image"), f("banner_url", "Banner address", "image"), f("seo_title", "Search title"), f("seo_description", "Search description"),
      f("is_visible", "Visible", "bool", { initial: "on" }), sortOrder],
  },
  collections: {
    area: "admin", title: "Collections", singular: "collection", table: "collections", permission: "catalogue.manage", search: "title", order: { column: "sort_order" }, create: true, remove: true,
    columns: [c("title", "Title"), c("is_published", "Published", "bool"), c("sort_order", "Order")],
    fields: [f("title", "Title", "text", req), f("slug", "Web address name", "slug", req), f("description", "Description", "textarea"), f("image_url", "Artwork address", "image"), f("is_published", "Published", "bool"), sortOrder],
  },
  banners: {
    area: "admin", title: "Banners", singular: "banner", table: "banners", permission: "marketing.manage", search: "title", order: { column: "sort_order" }, create: true, remove: true,
    columns: [c("title", "Title"), c("is_visible", "Visible", "bool"), c("starts_at", "Starts", "date"), c("ends_at", "Ends", "date"), c("sort_order", "Order")],
    fields: [f("title", "Title", "text", req), f("description", "Description", "textarea"), f("alt", "Description for screen readers", "text", req),
      f("desktop_image_url", "Artwork 1600×900", "image", req), f("mobile_image_url", "Separate mobile artwork (optional)", "image"), f("href", "Opens (path on this site)", "path", req),
      f("placement", "Placement", "select", { ...req, options: ["home_primary", "home_secondary", "category"] }), f("interval_ms", "Display time (milliseconds)", "int", { ...req, initial: "5000" }),
      f("starts_at", "Starts (Accra time)", "datetime"), f("ends_at", "Ends (Accra time)", "datetime"), f("is_visible", "Visible", "bool"), sortOrder],
  },
  shipping: {
    area: "admin", title: "Delivery zones", singular: "delivery zone", table: "delivery_zones", permission: "shipping.manage", search: "name", order: { column: "region" }, create: true, remove: true,
    columns: [c("name", "Area"), c("region", "Region"), c("fee_minor", "Fee", "money"), c("is_active", "Active", "bool")],
    fields: [f("region", "Region", "text", req), f("name", "Area", "text", req), f("fee_minor", "Delivery fee (GH₵)", "money", req), f("free_over_minor", "Free above (GH₵)", "money"), f("is_active", "Active", "bool", { initial: "on" })],
  },
  "pickup-locations": {
    area: "admin", title: "Pickup points", singular: "pickup point", table: "pickup_locations", permission: "shipping.manage", search: "name", order: { column: "name" }, create: true, remove: true,
    columns: [c("name", "Name"), c("region", "Region"), c("phone", "Phone"), c("is_active", "Active", "bool")],
    fields: [f("name", "Name", "text", req), f("address", "Address", "textarea", req), f("region", "Region", "text", req), f("phone", "Phone"),
      f("map_embed_url", "Google Maps embed code (Share, then Embed a map)", "map"), f("position", "Latitude, longitude for directions", "position"),
      f("hours", "Opening hours", "textarea"), f("instructions", "Pickup instructions", "textarea"), f("is_active", "Active", "bool", { initial: "on" })],
  },
  orders: {
    area: "admin", title: "Orders", singular: "order", table: "orders", permission: "orders.manage", search: "reference", order: newest, detail: true,
    columns: [c("reference", "Order"), c("contact_name", "Customer"), c("status", "Status"), c("total_minor", "Total", "money"), c("created_at", "Placed", "date")],
  },
  preorders: {
    area: "admin", title: "Preorders", singular: "preorder", table: "order_items", permission: "orders.manage", search: "title", order: { column: "expected_arrival_from" }, filter: { is_preorder: true }, detail: true,
    columns: [c("title", "Item"), c("quantity", "Qty"), c("allocated_quantity", "Allocated"), c("preorder_stage", "Stage"), c("expected_arrival_from", "Expected", "date")],
  },
  fulfilment: {
    area: "admin", title: "Fulfilment queue", singular: "task", table: "fulfilment_groups", permission: "fulfilment.manage", order: { column: "created_at" },
    columns: [c("method", "Method"), c("status", "Status"), c("created_at", "Queued", "date")],
  },
  customers: {
    area: "admin", title: "Customers", singular: "customer", table: "profiles", permission: "customers.view", search: "full_name", order: newest,
    columns: [c("full_name", "Name"), c("email", "Email"), c("phone", "Phone"), c("status", "Status"), c("created_at", "Joined", "date")],
  },
  support: {
    area: "admin", title: "Support tickets", singular: "ticket", table: "support_tickets", permission: "support.manage", search: "subject", order: newest,
    columns: [c("subject", "Subject"), c("status", "Status"), c("created_at", "Opened", "date")],
    fields: [f("status", "Status", "select", { ...req, options: ["open", "pending", "resolved", "closed"] })],
  },
  settings: {
    area: "super-admin", title: "Settings and page text", singular: "setting", table: "platform_settings", permission: "settings.manage", idColumn: "key", search: "key", order: { column: "key" }, create: true, remove: true,
    columns: [c("key", "Key"), c("is_public", "Public", "bool")],
    fields: [f("key", "Key (page wording is edited under Business and policies)", "text", { ...req, createOnly: true }), f("value", "Value", "textarea", req), f("is_public", "Visible to the public", "bool")],
  },
  roles: {
    area: "super-admin", title: "Roles", singular: "role", table: "roles", permission: "roles.manage", order: { column: "name" }, create: true,
    columns: [c("name", "Name"), c("key", "Key"), c("is_system", "Built in", "bool")],
    fields: [f("name", "Name", "text", req), f("key", "Key", "slug", { ...req, createOnly: true })],
  },
  "audit-logs": {
    area: "super-admin", title: "Audit log", singular: "entry", table: "audit_logs", permission: "audit.view", search: "resource", order: newest,
    columns: [c("resource", "Resource"), c("action", "Action"), c("resource_id", "Record"), c("actor", "By"), c("result", "Result"), c("created_at", "When", "date")],
  },
};

/** Show or hide where the table has such a switch, and delete where records may be removed. */
export function bulkActions(resource: Resource): BulkAction[] {
  if (resource.bulk) return resource.bulk;
  const toggle = resource.fields?.find((f) => f.type === "bool" && ["is_visible", "is_active", "is_published"].includes(f.name));
  return [
    ...(toggle ? [{ value: `on:${toggle.name}`, label: `Set “${toggle.label}” on` }, { value: `off:${toggle.name}`, label: `Set “${toggle.label}” off` }] : []),
    ...(resource.remove ? [{ value: "delete", label: "Delete", danger: true }] : []),
  ];
}
