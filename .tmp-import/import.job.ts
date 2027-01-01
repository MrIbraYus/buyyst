import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { it } from "vitest";
import * as catalogue from "../features/admin/catalogue";
import { newProductSchema } from "../features/admin/schemas";
import { uploadTicket } from "../lib/cloudinary";
import { rows } from "../lib/db";
import { firebase } from "../lib/firebase";

const WORK = "C:/Users/IBRAHIM/AppData/Local/Temp/claude/s/021401320958/scratchpad";
const ROOT = "C:/Users/IBRAHIM/Desktop/cold/Pictures";
const serial = (v: string) => (/^\d{5}$/.test(v) ? new Date(Date.UTC(1899, 11, 30) + Number(v) * 86_400_000).toISOString().slice(0, 10) : "");
const known = (v: string | undefined) => (!v || v === "N/A" ? "" : v);

it("imports the spreadsheet", { timeout: 7_200_000 }, async () => {
  const db = firebase()!.db;
  const pictures = new Map<string, string>();
  const walk = (d: string) => readdirSync(d).forEach((f) => (statSync(`${d}/${f}`).isDirectory() ? walk(`${d}/${f}`) : pictures.set(f, `${d}/${f}`)));
  walk(ROOT);
  const sheet = JSON.parse(readFileSync(`${WORK}/products2.json`, "utf8")) as Record<string, string>[];
  const [staff] = (await db.collection("users").where("role", "==", "super_admin").get()).docs;
  const categories = await rows<{ id: string; name: string }>(db.collection("categories"));
  const ready = sheet.map((r) => {
    const category = categories.find((c) => c.name === r.D);
    const files = r.E.split(";").map((f) => f.trim()).filter(Boolean);
    if (!category || files.some((f) => !pictures.has(f))) throw new Error(`Row "${r.C}": unknown category or missing picture`);
    const values = newProductSchema.parse({
      name: r.C, price_minor: r.G, sale_price_minor: known(r.H), category_id: category.id, new_category: "",
      availability: r.I === "Pre-order" ? "preorder" : "available", quantity: known(r.J), ready_from: serial(r.K ?? ""), ready_to: serial(r.L ?? ""),
      description: r.F ?? "", is_featured: r.N === "Yes", publish: r.M === "Yes", images: [],
    });
    return { values, files };
  });

  // Uploaded pictures are remembered, so a run that stops can carry on where it was.
  const log = `${WORK}/uploaded.jsonl`;
  const done = new Map<string, { url: string; publicId: string }>(existsSync(log)
    ? readFileSync(log, "utf8").trim().split("\n").map((l) => JSON.parse(l) as [string, { url: string; publicId: string }]) : []);
  const upload = async (file: string) => {
    for (let attempt = 1; ; attempt++) {
      if (done.has(file)) return done.get(file)!;
      try {
        const ticket = uploadTicket("products")!, body = new FormData();
        for (const [k, v] of Object.entries(ticket.fields)) body.append(k, v);
        body.append("file", new Blob([readFileSync(pictures.get(file)!)]), file);
        const response = await fetch(ticket.url, { method: "POST", body, signal: AbortSignal.timeout(90_000) });
        const result = (await response.json()) as { secure_url: string; public_id: string; error?: { message: string } };
        if (!response.ok) throw new Error(result.error?.message);
        const image = { url: result.secure_url, publicId: result.public_id };
        done.set(file, image);
        appendFileSync(log, `${JSON.stringify([file, image])}\n`);
        return image;
      } catch (error) {
        if (attempt >= 5) throw error;
        await new Promise((r) => setTimeout(r, attempt * 3000));
      }
    }
  };
  const queue = ready.flatMap((p) => p.files);
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f = queue.shift(); f; f = queue.shift()) await upload(f); }));
  process.stdout.write(`pictures uploaded ${done.size}\n`);

  const existing = new Set((await rows<{ id: string; name: string }>(db.collection("products"))).map((p) => p.name));
  let added = 0;
  // Last row first, so the shop lists them in the sheet's order (newest first).
  for (const { values, files } of [...ready].reverse()) {
    if (existing.has(values.name)) { process.stdout.write(`skipped, already there: ${values.name}\n`); continue; }
    await catalogue.createProduct(db, staff.id, { ...values, images: await Promise.all(files.map(upload)) });
    if (++added % 10 === 0) process.stdout.write(`added ${added}\n`);
  }
  process.stdout.write(`finished, added ${added}\n`);
});
