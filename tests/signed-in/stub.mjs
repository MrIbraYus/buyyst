// Test-only stand-in for Supabase: a signed-in user with every permission and a few fixture rows.
// It checks that pages render and behave; database rules are tested separately on PGlite.
import { createServer } from "node:http";

export const ID = "11111111-1111-4111-8111-111111111111";
const user = { id: ID, email: "staff@example.test", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const at = "2026-12-01T10:00:00Z";
const variant = { id: ID, sku: "LAMP-1", colour: "Black", size: null, price_minor: 2500, compare_at_minor: null, availability: "preorder", is_active: true,
  expected_arrival_from: "2027-02-01", expected_arrival_to: null, preorder_message: null, preorder_terms: null };
const product = { id: ID, slug: "test-lamp", title: "Test fixture lamp", description: "Fixture", specifications: {}, status: "published", created_at: at, product_variants: [variant], product_images: [] };
const order = { id: ID, reference: "T-1", status: "processing", fulfilment_method: "delivery", created_at: at, subtotal_minor: 2500, discount_minor: 0, delivery_minor: 0, total_minor: 2500,
  contact_name: "Test", contact_phone: "+233241234567", contact_email: "t@example.test", address: { city: "Accra" },
  order_items: [{ id: ID, title: "Test fixture lamp", variant_label: "Black", quantity: 1, unit_price_minor: 2500, is_preorder: true }], order_status_history: [], payments: [] };
const preorder = { id: ID, variant_id: ID, title: "Test fixture lamp", variant_label: "Black", quantity: 1, unit_price_minor: 2500, allocated_quantity: 0, preorder_stage: "dispatched", is_preorder: true,
  expected_arrival_from: "2027-02-01", expected_arrival_to: null, orders: order };
const FIXTURES = {
  admin_product_list: [{ id: ID, title: product.title, status: "draft", price_minor: 2500, availability: "preorder", stock: 0, skus: "LAMP-1", variant_count: 1, preorder_count: 0, sold: 0, is_featured: false, created_at: at, updated_at: at }],
  // The same sections the real database is seeded with; without them the home page is empty.
  homepage_sections: [["banners", null], ["categories", "Shop by category"], ["bento", "Explore"], ["new-arrivals", "New arrivals"], ["collections", "Collections"], ["discover", "Discover more"], ["newsletter", null]]
    .map(([type, heading], i) => ({ id: `${ID.slice(0, -1)}${i + 2}`, type, heading, status: "published", is_visible: true, sort_order: (i + 1) * 10 })),
  products: [product], product_variants: [{ ...variant, products: product }], orders: [order], order_items: [preorder],
  profiles: [{ id: ID, full_name: "Test Person", phone: "+233241234567", email: user.email, status: "active", created_at: at }],
  // The owner's map, so the pickup screens can be previewed. The name and address are placeholders.
  pickup_locations: [{ id: ID, name: "Preview pickup point", address: "Kumasi", region: "Ashanti", phone: null, hours: null, instructions: null, position: "6.689260, -1.662649", is_active: true,
    map_embed_url: "https://www.google.com/maps/embed?pb=!4v1798749336636!6m8!1m7!1sJBEGl3oomhj_ALwA8i1UpQ!2m2!1d6.68925993626036!2d-1.6626481889446!3f354.69520147428915!4f-0.20094358058859996!5f3.325193203789971" }],
  support_tickets: [{ id: ID, user_id: ID, subject: "Test ticket", status: "open", created_at: at, support_messages: [] }],
  roles: [{ id: ID, key: "helper", name: "Helper", is_system: false }],
  user_addresses: [{ id: ID, full_name: "Test", phone: "+233241234567", street: "1 Test Rd", area: "Osu", city: "Accra", region: "Greater Accra", is_default: true }],
  delivery_zones: [{ id: ID, region: "Greater Accra", name: "Test zone", fee_minor: 1500, free_over_minor: null, is_active: true }],
};
// Every other table answers with one generic row for by-id lookups and nothing for lists.
const generic = { id: ID, key: "k", name: "Generic", title: "Generic", type: "banners", status: "draft", created_at: at };

// Roles for `npm run demo`. Any other token (the browser tests) has every permission.
const ADMIN = ["admin.access", "catalogue.manage", "inventory.manage", "orders.manage", "fulfilment.manage", "shipping.manage", "customers.view", "marketing.manage", "support.manage"];
const ROLES = {
  user: { label: "Customer", start: "/account", can: () => false },
  admin: { label: "Admin", start: "/admin", can: (p) => ADMIN.includes(p) },
  super: { label: "Super Admin", start: "/super-admin", can: () => true },
};
const APP = "http://127.0.0.1:3101";

function picker(req, res, url) {
  const role = ROLES[url.searchParams.get("as")];
  if (role) {
    const session = { access_token: `demo.${url.searchParams.get("as")}.token`, refresh_token: "demo", token_type: "bearer", expires_in: 86400,
      expires_at: Math.floor(Date.now() / 1000) + 86400, user: { id: ID, email: user.email } };
    // Cookies ignore ports, so the app on the same host receives this one.
    res.writeHead(302, { "set-cookie": `sb-127-auth-token=base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}; Path=/; Max-Age=86400; SameSite=Lax`, location: APP + role.start });
    return res.end();
  }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(`<!doctype html><meta name="viewport" content="width=device-width"><title>Buyyst local preview</title>
<body style="font:16px system-ui;max-width:28rem;margin:3rem auto;padding:0 1rem"><h1>Buyyst local preview</h1>
<p>Fake data on this computer only. No accounts are created and nothing is saved.</p>
${Object.entries(ROLES).map(([k, r]) => `<p><a href="/?as=${k}" style="display:block;padding:1rem;border-radius:12px;background:#013C19;color:#F5EFDF;text-decoration:none;font-weight:700">View as ${r.label}</a></p>`).join("")}
<p>Come back to this page to switch role.</p>`);
}

createServer((req, res) => {
  const url = new URL(req.url, "http://stub");
  if (url.pathname === "/") return picker(req, res, url);
  const role = ROLES[/^Bearer demo\.(\w+)\./.exec(req.headers.authorization ?? "")?.[1]];
  const send = (body, headers = {}) => { res.writeHead(200, { "content-type": "application/json", ...headers }); res.end(req.method === "HEAD" ? undefined : JSON.stringify(body)); };
  if (url.pathname.startsWith("/auth/v1/")) return send(user);
  const refuse = () => { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ code: "DEMO", message: "this is the preview, nothing is saved" })); };
  if (url.pathname === "/rest/v1/rpc/has_permission") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    return req.on("end", () => send(role ? role.can(JSON.parse(body || "{}").p) : true));
  }
  if (!["GET", "HEAD"].includes(req.method)) return refuse();
  const table = url.pathname.replace("/rest/v1/", "");
  const single = url.searchParams.has("id") || url.searchParams.has("key") || url.searchParams.has("slug");
  // The new-product form asks for the rows of an all-zero id, which a real database does not have.
  const rows = url.search.includes("00000000-0000-0000-0000-000000000000") ? [] : FIXTURES[table] ?? (single ? [generic] : []);
  const object = req.headers.accept?.includes("pgrst.object");
  send(object ? (rows[0] ?? null) : rows, { "content-range": `0-${Math.max(rows.length - 1, 0)}/${rows.length}` });
}).listen(54399, "127.0.0.1");
