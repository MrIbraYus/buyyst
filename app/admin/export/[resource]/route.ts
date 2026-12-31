import { notFound } from "next/navigation";
import { applyFilters, applyOrder, parseListParams, toCsv } from "@/features/admin/query";
import { RESOURCES } from "@/features/admin/resources";
import { requirePermission } from "@/lib/security/guard";

const LIMIT = 5000;

/** Exports what the list shows for the same filters, under the same permission. */
export async function GET(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource: name } = await params;
  const resource = RESOURCES[name];
  if (!resource) notFound();
  const { supabase } = await requirePermission(resource.permission, `/${resource.area}/${name}`);
  const list = parseListParams(resource, Object.fromEntries(new URL(request.url).searchParams));
  const columns = resource.columns.filter((c) => c.format !== "image");
  const rows: Record<string, unknown>[] = [];
  // The API returns at most 1000 rows a request.
  for (let at = 0; at < LIMIT; at += 1000) {
    const base = supabase.from(resource.listTable ?? resource.table).select(columns.map((c) => c.key).join(","));
    const { data, error } = await applyOrder(applyFilters(base, resource, list), resource, list).range(at, at + 999);
    if (error && error.code !== "PGRST103") return new Response("The export could not be created.", { status: 500 });
    rows.push(...((data ?? []) as unknown as Record<string, unknown>[]));
    if ((data?.length ?? 0) < 1000) break;
  }
  const csv = toCsv([columns.map((c) => (c.format === "money" ? `${c.label} (GHS)` : c.label)),
    ...rows.map((r) => columns.map((c) => (c.format === "money" && r[c.key] != null ? (Number(r[c.key]) / 100).toFixed(2) : r[c.key])))]);
  return new Response(`﻿${csv}`, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="buyyst-${name}.csv"`, "cache-control": "no-store" },
  });
}
