// Imports batch 3 and the delivery settings for every product. Safe to run again.
//   node scripts/import-catalogue.mjs <folder holding "batch 1".."batch 3"> --check    spreadsheets and pictures only
//   node scripts/import-catalogue.mjs <folder>                                          dry run against the database
//   node scripts/import-catalogue.mjs <folder> --apply                                  import (run `npm run backup` first)
// New products are hidden and new delivery areas are off. Existing products get delivery settings only.
// Supplier codes stay in the private "imports" collection and never reach the product itself.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { FREE_GROUP } from "../lib/delivery.ts";

const [folder, ...flags] = process.argv.slice(2);
if (!folder) throw new Error("Name the folder that holds the batches");
const apply = flags.includes("--apply"), offline = flags.includes("--check");
const project = resolve(import.meta.dirname, "..");
const sheet = JSON.parse(execFileSync("python", ["-I", join(project, "scripts", "read-workbooks.py"), resolve(folder)], { encoding: "utf8", maxBuffer: 1 << 26 }));

const TYPES = { Standard: "standard", "Free Kumasi": "free_kumasi", Custom: "custom" };
const pesewas = (value) => (value === "" || value === "N/A" || value == null ? null : Math.round(Number(value) * 100));
// Excel counts days from 30 December 1899.
const date = (value) => (Number(value) ? new Date(Date.UTC(1899, 11, 30) + Number(value) * 86400000).toISOString().slice(0, 10) : null);
const slugify = (name) => name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "item";
const plain = (name) => name.toLowerCase().replace(/\s+/g, " ").trim();

const issues = [], problem = (code, name, text) => issues.push({ code, name, problem: text });

// ---------------------------------------------------------------- the spreadsheets
const source = new Map();
for (const row of sheet.products) {
  const files = row["Pictures in order"].split(/\s+/).filter(Boolean);
  const code = files[0]?.split("-")[0];
  if (!code) { problem("?", row["Product name"], "no picture names, so no code"); continue; }
  if (source.has(code)) problem(code, row["Product name"], "the code is used twice");
  source.set(code, { ...row, code, files });
}

const delivery = new Map();
for (const row of sheet.delivery) {
  const type = TYPES[row["Delivery type"]], minimum = pesewas(row["Minimum fee (GHS)"]);
  const known = source.get(row.Code);
  if (!type) problem(row.Code, row["Product name"], `unknown delivery type "${row["Delivery type"]}"`);
  else if (type === "custom" ? !(minimum > 0) : minimum !== null) problem(row.Code, row["Product name"], "only a custom delivery has a minimum fee, and it needs one");
  else if (!known) problem(row.Code, row["Product name"], "not in any product spreadsheet");
  else if (known["Retailer SKU"] !== row["Retailer SKU"]) problem(row.Code, row["Product name"], "the retailer code differs between the spreadsheets");
  else delivery.set(row.Code, { delivery_type: type, delivery_min_minor: type === "custom" ? minimum : null });
}

const today = new Date().toISOString().slice(0, 10);
const fresh = [];
for (const item of source.values()) {
  if (item.batch !== "3") continue;
  const category = join(resolve(folder), "batch 3", "Pictures", item.Category);
  const directory = existsSync(category) ? readdirSync(category).find((d) => d.split(" ")[0] === item.code) : undefined;
  const paths = item.files.map((f) => join(category, directory ?? "", f));
  if (!directory || paths.some((p) => !existsSync(p))) { problem(item.code, item["Product name"], "a picture is missing"); continue; }
  const price = pesewas(item["Price (GHS)"]), sale = pesewas(item["Sale price (GHS)"]);
  if (!(price > 0) || (sale !== null && !(sale < price))) { problem(item.code, item["Product name"], "check the price and sale price"); continue; }
  const preorder = item.Availability === "Pre-order";
  fresh.push({
    code: item.code, name: item["Product name"].trim(), category: item.Category, description: item.Description.trim(), paths,
    price_minor: price, sale_price_minor: sale, availability: preorder ? "preorder" : "available",
    ready_from: preorder ? date(item["Expected from"]) : null, ready_to: preorder ? date(item["Expected to"]) : null,
    stock: preorder ? 0 : Number(item.Quantity) || 0, is_featured: item["Feature on homepage"] === "Yes",
  });
}

const rates = sheet.rates.map((r) => ({
  region: r.Region.trim(), name: r["Area name"].trim(), fee_minor: pesewas(r["Fee (GHS)"]),
  free_zone: r["Free zone"] === FREE_GROUP ? FREE_GROUP : null, estimated_period: r["Estimated delivery period"] || null,
}));

const stale = fresh.filter((p) => p.ready_from && p.ready_from < today).length;
const checks = [
  "Stock counts and arrival dates are planning estimates: confirm both before selling.",
  ...(stale ? [`${stale} pre-orders have an arrival date that has already passed.`] : []),
  "Check prices, sizes and colours against what you will actually supply.",
  "Make sure you have permission to use the pictures.",
  "New delivery areas and fees are off until you show them under Delivery and pickup.",
];
const pictures = fresh.reduce((n, p) => n + p.paths.length, 0);
console.log(`Spreadsheets: ${fresh.length} new products, ${pictures} pictures, ${delivery.size} delivery settings, ${rates.length} area rates, ${issues.length} problems`);
if (offline) { for (const i of issues) console.log(i.code, i.name, "-", i.problem); process.exit(0); }

// ---------------------------------------------------------------- the database
process.loadEnvFile(join(project, ".env.local"));
const { initializeApp, cert } = await import("firebase-admin/app");
const { getFirestore } = await import("firebase-admin/firestore");
const env = process.env;
initializeApp({ credential: cert({ projectId: env.FIREBASE_PROJECT_ID, clientEmail: env.FIREBASE_CLIENT_EMAIL, privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n") }) });
const db = getFirestore();
const all = async (name) => (await db.collection(name).get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const [products, categories, zones, imported] = await Promise.all([all("products"), all("categories"), all("delivery_zones"), all("imports")]);
const now = new Date().toISOString();
const counts = { Created: 0, Edited: 0, Unchanged: 0, "Missing pictures": issues.filter((i) => i.problem.includes("picture")).length, Conflicts: 0 };
const writes = [];
const write = (collection, id, data, merge = true) => writes.push([db.collection(collection).doc(id), data, merge]);

async function upload(path) {
  const bytes = readFileSync(path);
  const params = { folder: "buyyst/products", overwrite: "false", public_id: createHash("sha256").update(bytes).digest("hex").slice(0, 24), timestamp: String(Math.floor(Date.now() / 1000)) };
  const signature = createHash("sha1").update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + env.CLOUDINARY_API_SECRET).digest("hex");
  const form = new FormData();
  for (const [k, v] of Object.entries({ ...params, api_key: env.CLOUDINARY_API_KEY, signature })) form.set(k, v);
  form.set("file", new Blob([bytes], { type: "image/jpeg" }), "picture.jpg");
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: form, signal: AbortSignal.timeout(60_000) }).catch((error) => ({ ok: false, statusText: error.message }));
    if (response.ok) { const { secure_url, public_id } = await response.json(); return { url: secure_url, public_id }; }
    if (attempt === 3) throw new Error(`Picture not uploaded (${response.statusText}). Run again: what is done is kept.`);
  }
}

// New products, under ids made from their codes, so a second run finds them.
const slugs = new Set(products.map((p) => p.slug));
for (const item of fresh) {
  const id = `p${item.code.toLowerCase()}`;
  if (products.some((p) => p.id === id)) { counts.Unchanged++; continue; }
  const category = categories.find((c) => plain(c.name) === plain(item.category));
  const settings = delivery.get(item.code);
  if (!category || !settings) { problem(item.code, item.name, category ? "no usable delivery setting" : `no category called ${item.category}`); continue; }
  let slug = slugify(item.name);
  for (let n = 2; slugs.has(slug); n++) slug = `${slugify(item.name)}-${n}`;
  slugs.add(slug);
  counts.Created++;
  if (!apply) continue;
  const images = [];
  for (const [position, path] of item.paths.entries()) images.push({ id: `${id}-${position + 1}`, ...(await upload(path)), alt: item.name, position });
  const variant = { id: `${id}_1`, sku: item.code, options: {}, price_minor: null, sale_price_minor: null, stock_on_hand: item.stock, stock_reserved: 0, low_stock_at: 3, is_active: true, position: 0 };
  // Saved one at a time, so that an interrupted run keeps what it finished.
  const batch = db.batch();
  batch.create(db.collection("products").doc(id), {
    name: item.name, slug, category_id: category.id, short_description: "", description: item.description, price_minor: item.price_minor, sale_price_minor: item.sale_price_minor,
    availability: item.availability, ready_from: item.ready_from, ready_to: item.ready_to, is_featured: item.is_featured, status: "draft", ...settings,
    product_images: images, product_variants: [variant], created_at: now, updated_at: now,
  });
  batch.set(db.collection("imports").doc(item.code), { product_id: id, retailer_sku: source.get(item.code)["Retailer SKU"], imported_at: now });
  if (item.stock) batch.set(db.collection("inventory_movements").doc(`import-${item.code}`), { product_id: id, variant_id: variant.id, label: item.name, delta: item.stock, reason: "Opening stock", reference: null, actor_id: null, created_at: now });
  await batch.commit();
  if (counts.Created % 20 === 0) console.log(`${counts.Created} added`);
}

// Products imported earlier: found by the recorded code, or by the exact record they were made from.
for (const item of source.values()) {
  if (item.batch === "3") continue;
  const settings = delivery.get(item.code);
  if (!settings) continue;
  const recorded = imported.find((i) => i.id === item.code)?.product_id;
  const matches = recorded ? products.filter((p) => p.id === recorded)
    : products.filter((p) => p.name === item["Product name"].trim() && p.description === item.Description.trim() && p.price_minor === pesewas(item["Price (GHS)"]));
  if (matches.length !== 1) { problem(item.code, item["Product name"], matches.length ? "more than one product matches" : "no unchanged product matches: set its delivery by hand"); continue; }
  const [product] = matches;
  if (!recorded) write("imports", item.code, { product_id: product.id, retailer_sku: item["Retailer SKU"], imported_at: now });
  // A setting staff have already chosen is kept.
  if (product.delivery_type) counts.Unchanged++;
  else { counts.Edited++; write("products", product.id, { ...settings, updated_at: now }); }
}

for (const rate of rates) {
  const match = zones.find((z) => z.region === rate.region && plain(z.name) === plain(rate.name));
  const differs = !match || ["fee_minor", "free_zone", "estimated_period"].some((k) => (match[k] ?? null) !== rate[k]);
  if (!differs) counts.Unchanged++;
  else if (match?.is_active) problem("area", `${rate.name}, ${rate.region}`, "already shown to customers, so its settings were kept");
  else if (match) { counts.Edited++; write("delivery_zones", match.id, { ...rate, name: match.name, updated_at: now }); }
  else { counts.Created++; write("delivery_zones", `${slugify(rate.region)}-${slugify(rate.name)}`, { ...rate, is_active: false, updated_at: now }, false); }
}

counts.Conflicts = issues.length - counts["Missing pictures"];
if (apply) {
  for (let from = 0; from < writes.length; from += 400) {
    const batch = db.batch();
    for (const [ref, data, merge] of writes.slice(from, from + 400)) batch.set(ref, data, { merge });
    await batch.commit();
  }
  await db.collection("meta").doc("catalogue").set({ version: `${Date.now()}`, full: `${Date.now()}` });
  await db.collection("audit_logs").add({ actor_id: null, action: "catalogue.import", entity: "import", entity_id: "batch-03", detail: counts, created_at: now });
}
await db.collection("import_reports").doc("latest").set({ file: "Buyyst-Products-Batch-03.xlsx", applied: apply, created_at: now, counts, checks, issues: issues.slice(0, 500) });
console.log(apply ? "Imported." : "Dry run: nothing changed but the report.", JSON.stringify(counts));
for (const i of issues.slice(0, 40)) console.log(i.code, i.name, "-", i.problem);
