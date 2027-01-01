// Loads the owner's delivery workbook (areas, regional fees, delivery times). Staff change them afterwards under Delivery and pickup.
//   node scripts/set-delivery-areas.mjs <workbook.xlsx>             shows what would change
//   add --apply to write, and --show-pickups to show every pickup point to customers
import { execFileSync } from "node:child_process";
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!file) throw new Error("Give the path of the delivery workbook.");
const read = `
import sys,json,importlib.util
sys.dont_write_bytecode=True
s=importlib.util.spec_from_file_location("rw","scripts/read-workbooks.py"); rw=importlib.util.module_from_spec(s); s.loader.exec_module(rw)
wb=rw.read(sys.argv[1])
out={n:[dict(zip(wb[n][0],r)) for r in wb[n][1:] if any(r)] for n in ("delivery_zones","Regions")}
sys.stdout.buffer.write(json.dumps(out).encode())
`;
const sheet = JSON.parse(execFileSync("python", ["-I", "-c", read, file], { encoding: "utf8", maxBuffer: 1 << 26 }));
const pesewas = (v) => {
  const n = Math.round(Number(v));
  if (!Number.isInteger(n) || n <= 0) throw new Error(`Not a fee: ${v}`);
  return n;
};
const wanted = [
  ...sheet.delivery_zones.map((r) => ({
    region: r.region, name: r.name, fee_minor: pesewas(r.fee_minor), free_zone: r.free_kumasi === "1" ? "Kumasi core" : null,
    estimated_period: r.estimated_period || null, is_active: r.is_active === "1",
  })),
  // Destinations the list does not name are charged the regional fee.
  ...sheet.Regions.map((r) => ({
    region: r.Region, name: `Other area in ${r.Region}`, fee_minor: pesewas(Number(r["Default fee (GHS)"]) * 100), free_zone: null,
    estimated_period: r["Estimated delivery period"] || null, is_active: true,
  })),
];

process.loadEnvFile(".env.local");
const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail, FIREBASE_PRIVATE_KEY: key } = process.env;
initializeApp({ credential: cert({ projectId, clientEmail, privateKey: key.replace(/\\n/g, "\n") }) });
const db = getFirestore();
const apply = process.argv.includes("--apply");
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const zones = (await db.collection("delivery_zones").get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const now = new Date().toISOString();
const writes = [];
const count = { created: 0, edited: 0, unchanged: 0, pickups_shown: 0 };

for (const zone of wanted) {
  const match = zones.find((z) => z.region === zone.region && plain(z.name) === plain(zone.name));
  if (match && ["fee_minor", "free_zone", "estimated_period", "is_active"].every((k) => (match[k] ?? null) === zone[k])) { count.unchanged++; continue; }
  count[match ? "edited" : "created"]++;
  writes.push([db.collection("delivery_zones").doc(match?.id ?? `${slug(zone.region)}-${slug(zone.name)}`), { ...zone, name: match?.name ?? zone.name, updated_at: now }]);
}
if (process.argv.includes("--show-pickups")) {
  for (const d of (await db.collection("pickup_locations").get()).docs) {
    if (d.data().is_active) continue;
    count.pickups_shown++;
    writes.push([d.ref, { is_active: true, updated_at: now }]);
  }
}

console.log(`${projectId}: ${count.created} areas to add, ${count.edited} to change, ${count.unchanged} unchanged, ${count.pickups_shown} pickup points to show.`);
if (!apply) console.log("Nothing written. Add --apply to write.");
else if (writes.length) {
  const batch = db.batch();
  for (const [ref, data] of writes) batch.set(ref, data, { merge: true });
  batch.set(db.collection("meta").doc("catalogue"), { version: String(Date.now()), full: String(Date.now()) });
  batch.set(db.collection("audit_logs").doc(), { actor_id: null, action: "delivery.import", entity: "delivery_zones", entity_id: "many", detail: count, created_at: now });
  await batch.commit();
  console.log("Written.");
}
