import type { Field } from "./resources";

/** "25.5" -> 2550 using string maths only, so no floating point touches money. */
export function toMinor(input: string): number | null {
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(input.trim().replaceAll(",", ""));
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
}
export const fromMinor = (minor: number) => `${Math.trunc(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;

const CHECKS: Partial<Record<Field["type"], [RegExp, string]>> = {
  slug: [/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/, "use lowercase letters, numbers and hyphens"],
  path: [/^\/(?![/\\])/, "must be a path on this site, such as /shop"],
  image: [/^(\/(?![/\\])|https:\/\/res\.cloudinary\.com\/)/, "must be a Cloudinary address"],
  map: [/^https:\/\/www\.google\.com\/maps\/embed\?[^"'<>\s]+$/, "must be a Google Maps embed code"],
  position: [/^-?\d{1,2}(\.\d+)?, ?-?\d{1,3}(\.\d+)?$/, "must look like 6.689260, -1.662649"],
  int: [/^\d{1,9}$/, "must be a whole number"],
  ref: [/^[0-9a-f-]{36}$/i, "choose an option"],
  date: [/^\d{4}-\d{2}-\d{2}$/, "must be a date"],
  datetime: [/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, "must be a date and time"],
};

export function parseFields(fields: Field[], form: FormData, creating: boolean) {
  const row: Record<string, string | number | boolean | string[] | Record<string, string> | null> = {};
  const errors: string[] = [];
  for (const field of fields) {
    if (field.createOnly && !creating) continue;
    if (field.type === "bool") { row[field.name] = form.get(field.name) === "on"; continue; }
    if (field.type === "tags") {
      row[field.name] = [...new Set(String(form.get(field.name) ?? "").split(",").map((t) => t.trim().slice(0, 40)).filter(Boolean))].slice(0, 30);
      continue;
    }
    if (field.type === "specs") {
      const lines = String(form.get(field.name) ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
      const pairs = lines.map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]);
      if (lines.some((l) => l.indexOf(":") < 1) || pairs.some(([, v]) => !v)) errors.push(`${field.label}: every line needs a name and a value`);
      else row[field.name] = Object.fromEntries(pairs);
      continue;
    }
    let value = String(form.get(field.name) ?? "").trim();
    // Accept the whole <iframe> snippet Google gives, keeping only its address.
    if (field.type === "map") value = /src="([^"]+)"/.exec(value)?.[1] ?? value;
    if (!value) {
      if (field.required) errors.push(`${field.label} is required`);
      else row[field.name] = field.blank ?? null;
      continue;
    }
    if (value.length > 10_000) { errors.push(`${field.label} is too long`); continue; }
    if (field.options && !field.options.includes(value)) { errors.push(`${field.label}: choose an option`); continue; }
    if (field.type === "money") {
      const minor = toMinor(value);
      if (minor === null) errors.push(`${field.label}: use an amount such as 25.00`);
      else row[field.name] = minor;
      continue;
    }
    const check = CHECKS[field.type];
    if (check && !check[0].test(value)) { errors.push(`${field.label} ${check[1]}`); continue; }
    // Business time is Africa/Accra, which is UTC all year.
    row[field.name] = field.type === "int" ? Number(value) : field.type === "datetime" ? `${value.slice(0, 16)}:00Z` : value;
  }
  return { row, errors };
}

/** Minimal CSV reader with quoted fields and doubled quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { rows.at(-1)!.push(cell); cell = ""; }
    else if (ch === "\n") { rows.at(-1)!.push(cell); cell = ""; rows.push([]); }
    else if (ch !== "\r") cell += ch;
  }
  rows.at(-1)!.push(cell);
  return rows.filter((r) => r.some((c) => c.trim()));
}

export const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Date filter for dashboards. Returns [from, to) as ISO strings in UTC (Accra time). */
export function dateRange(range: string, now: Date, from?: string, to?: string): [string, string] {
  const day = 86_400_000;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const iso = (ms: number) => new Date(ms).toISOString();
  const valid = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? Date.parse(v) : null);
  if (range === "custom") {
    const start = valid(from), end = valid(to);
    if (start !== null && end !== null && end >= start) return [iso(start), iso(end + day)];
  }
  if (range === "today") return [iso(today), iso(today + day)];
  if (range === "yesterday") return [iso(today - day), iso(today)];
  if (range === "month") return [iso(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)), iso(today + day)];
  const days = range === "30d" ? 30 : 7;
  return [iso(today - (days - 1) * day), iso(today + day)];
}
