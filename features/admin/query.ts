import { toMinor } from "./parse";
import { filterKey, type Filter, type Resource } from "./resources";

export const PAGE_SIZES = [10, 25, 50, 100] as const;
export type ListParams = { q: string; sort: string; ascending: boolean; page: number; size: number; from: string; to: string; filters: Record<string, string> };
type Raw = Record<string, string | string[] | undefined>;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function accepts(filter: Filter, value: string): boolean {
  if (filter.kind === "min" || filter.kind === "max") return toMinor(value) !== null;
  if (filter.kind === "from" || filter.kind === "to") return DATE.test(value) && !Number.isNaN(Date.parse(value));
  if (filter.source) return /^[0-9a-f-]{36}$/i.test(value);
  return filter.options.some(([v]) => v === value);
}

/** Everything comes from the URL, so only configured columns and values are accepted. */
export function parseListParams(resource: Resource, raw: Raw): ListParams {
  const get = (key: string) => { const v = raw[key]; return String(Array.isArray(v) ? v[0] : (v ?? "")).trim(); };
  const sortable = resource.columns.filter((c) => c.sort !== false).map((c) => c.key);
  const chosen = sortable.includes(get("sort")) ? get("sort") : "";
  const size = Number(get("size"));
  const filters: Record<string, string> = {};
  for (const filter of resource.filters ?? []) {
    const key = filterKey(filter);
    const value = get(`f_${key}`);
    if (value && accepts(filter, value)) filters[key] = value;
  }
  const date = (key: string) => (resource.dateColumn && DATE.test(get(key)) && !Number.isNaN(Date.parse(get(key))) ? get(key) : "");
  return {
    q: resource.search ? get("q").slice(0, 100) : "",
    sort: chosen || resource.order.column,
    ascending: chosen ? get("dir") !== "desc" : (resource.order.ascending ?? true),
    page: Math.max(1, Math.min(100_000, Number.parseInt(get("page"), 10) || 1)),
    size: (PAGE_SIZES as readonly number[]).includes(size) ? size : 25,
    from: date("from"), to: date("to"), filters,
  };
}

/** The subset of the PostgREST builder used here. */
export type Filterable = {
  eq(column: string, value: string | boolean): Filterable;
  contains(column: string, value: string[]): Filterable;
  lte(column: string, value: string | number): Filterable;
  ilike(column: string, pattern: string): Filterable;
  gte(column: string, value: string | number): Filterable;
  lt(column: string, value: string): Filterable;
  order(column: string, options: { ascending: boolean; nullsFirst?: boolean }): Filterable;
  range(from: number, to: number): Filterable;
};

export function applyFilters<T>(builder: T, resource: Resource, params: ListParams): T {
  let query = builder as unknown as Filterable;
  for (const [column, value] of Object.entries(resource.filter ?? {})) query = query.eq(column, value);
  for (const filter of resource.filters ?? []) {
    const value = params.filters[filterKey(filter)];
    if (!value) continue;
    const { column, kind } = filter;
    if (kind === "min") query = query.gte(column, toMinor(value)!);
    else if (kind === "max") query = query.lte(column, toMinor(value)!);
    else if (kind === "from") query = query.gte(column, value);
    else if (kind === "to") query = query.lte(column, value);
    else if (kind === "contains") query = query.contains(column, [value]);
    else query = query.eq(column, value);
  }
  if (params.q && resource.search) query = query.ilike(resource.search, `%${params.q.replace(/[\\%_]/g, "\\$&")}%`);
  if (params.from) query = query.gte(resource.dateColumn!, `${params.from}T00:00:00Z`);
  if (params.to) query = query.lt(resource.dateColumn!, new Date(Date.parse(params.to) + 86_400_000).toISOString());
  return query as unknown as T;
}

/** A unique tiebreaker keeps pages stable when the sort column has repeated values. */
export function applyOrder<T>(builder: T, resource: Resource, params: ListParams): T {
  const id = resource.idColumn ?? "id";
  let query = (builder as unknown as Filterable).order(params.sort, { ascending: params.ascending, nullsFirst: false });
  if (params.sort !== id) query = query.order(id, { ascending: true });
  return query as unknown as T;
}

export function toSearch(params: ListParams, change: Partial<ListParams> = {}): string {
  const p = { ...params, ...change };
  const out = new URLSearchParams();
  if (p.q) out.set("q", p.q);
  out.set("sort", p.sort);
  out.set("dir", p.ascending ? "asc" : "desc");
  if (p.page > 1) out.set("page", String(p.page));
  out.set("size", String(p.size));
  if (p.from) out.set("from", p.from);
  if (p.to) out.set("to", p.to);
  for (const [column, value] of Object.entries(p.filters)) out.set(`f_${column}`, value);
  return out.toString();
}

/** Page numbers to offer around the current page, with first and last. */
export function pageNumbers(page: number, pages: number): number[] {
  return [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
}

/** Quotes every cell and neutralises values a spreadsheet would run as a formula. */
export function toCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map((cell) => {
    let text = cell === null || cell === undefined ? "" : typeof cell === "object" ? JSON.stringify(cell) : String(cell);
    if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
}
