import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/data";
import { EmptyState } from "@/components/storefront/empty-state";
import { requirePermission } from "@/lib/security/guard";
import { formatDate, humanise } from "@/lib/utilities/format";
import { formatMoney } from "@/lib/utilities/money";
import { DataGrid } from "./grid";
import { applyFilters, applyOrder, pageNumbers, PAGE_SIZES, parseListParams, toSearch } from "./query";
import { bulkActions, filterKey, RESOURCES, type Column } from "./resources";

const safeImage = (url: string) => /^(\/(?![/\\])|https:\/\/res\.cloudinary\.com\/)/.test(url);

function show(value: unknown, column: Column) {
  if (column.format === "image") {
    return typeof value === "string" && safeImage(value) ? <Image src={value} alt="" width={40} height={40} className="size-10 rounded-control object-cover" />
      : <span className="text-muted-foreground">None</span>;
  }
  if (column.format === "bool") return value ? "Yes" : "No";
  if (value === null || value === undefined || value === "") return "—";
  if (column.format === "money") return formatMoney(Number(value));
  if (column.format === "date") return formatDate(String(value));
  const text = String(value);
  if (column.key === "status" || column.key === "availability") return <span className="rounded-full border bg-muted px-2 py-0.5 text-xs font-semibold whitespace-nowrap">{humanise(text)}</span>;
  return text.length > 80 ? `${text.slice(0, 80)}…` : text;
}

export async function ResourceList({ area, name, raw = {} }: { area: "admin" | "super-admin"; name: string; raw?: Record<string, string | string[] | undefined> }) {
  const resource = RESOURCES[name];
  if (!resource || resource.area !== area) notFound();
  const base = `/${area}/${name}`;
  const { supabase } = await requirePermission(resource.permission, base);
  const params = parseListParams(resource, raw);
  const id = resource.idColumn ?? "id";
  const columns = [...new Set([id, ...resource.columns.map((c) => c.key)])].join(",");
  const query = applyOrder(applyFilters(supabase.from(resource.listTable ?? resource.table).select(columns, { count: "exact" }), resource, params), resource, params);
  const { data, count, error } = await query.range((params.page - 1) * params.size, params.page * params.size - 1);
  // Asking for a page past the end is not a failure: go back to the first page.
  if (error?.code === "PGRST103" && params.page > 1) redirect(`${base}?${toSearch(params, { page: 1 })}`);
  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / params.size));
  const openable = Boolean(resource.fields || resource.detail);
  const bulk = bulkActions(resource);
  const options = async (table: string, label: string) =>
    ((await supabase.from(table).select(`id,${label}`).order(label).limit(500)).data ?? []).map((r) => {
      const row = r as unknown as Record<string, string>;
      return [row.id, row[label]] as [string, string];
    });
  const [categories, collections] = bulk.some((b) => b.input === "category")
    ? await Promise.all([options("categories", "name"), options("collections", "title")]) : [[], []];
  const filterOptions = new Map(await Promise.all((resource.filters ?? []).filter((f) => f.source).map(async (f) => {
    const { table, label } = f.source!;
    const { data: list } = await supabase.from(table).select(`id,${label}`).order(label).limit(500);
    return [filterKey(f), (list ?? []).map((r) => r as unknown as Record<string, string>).map((r) => [r.id, r[label]] as [string, string])] as const;
  })));
  const control = "min-h-11 rounded-control border bg-surface px-3 text-sm";
  const link = (page: number, label: string, current = false) => (
    <Link key={label} href={`${base}?${toSearch(params, { page })}`} aria-current={current ? "page" : undefined}
      className="flex min-h-11 min-w-11 items-center justify-center rounded-control border bg-surface px-3 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">{label}</Link>
  );
  const filtered = Boolean(params.q || params.from || params.to || Object.keys(params.filters).length);
  return (
    <>
      <PageTitle title={resource.title}>
        <div className="flex gap-2">
          <a href={`/admin/export/${name}?${toSearch(params, { page: 1 })}`} className={buttonVariants({ variant: "outline" })}>Export CSV</a>
          {resource.create && <Link href={`${base}/new`} className={buttonVariants()}>New {resource.singular}</Link>}
        </div>
      </PageTitle>
      {(resource.search || resource.filters || resource.dateColumn) && (
        <form key={toSearch(params)} action={base} role="search" className="flex flex-wrap items-end gap-2">
          {resource.search && <input type="search" name="q" defaultValue={params.q} aria-label={`Search ${resource.title}`} placeholder="Search" className={`${control} w-full sm:w-64`} />}
          {resource.filters?.map((f) => {
            const key = filterKey(f);
            const range = f.kind === "min" || f.kind === "max" || f.kind === "from" || f.kind === "to";
            return range ? (
              <label key={key} className="grid text-xs font-semibold">{f.label}
                <input type={f.kind === "from" || f.kind === "to" ? "date" : "text"} inputMode={f.kind === "min" || f.kind === "max" ? "decimal" : undefined}
                  name={`f_${key}`} defaultValue={params.filters[key] ?? ""} className={`${control} w-36`} />
              </label>
            ) : (
              <select key={key} name={`f_${key}`} defaultValue={params.filters[key] ?? ""} aria-label={f.label} className={control}>
                <option value="">{f.label}: all</option>
                {(filterOptions.get(key) ?? f.options).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            );
          })}
          {resource.dateColumn && (["from", "to"] as const).map((k) => (
            <label key={k} className="grid text-xs font-semibold">{k === "from" ? "Added from" : "to"}<input type="date" name={k} defaultValue={params[k]} className={control} /></label>
          ))}
          <input type="hidden" name="sort" value={params.sort} />
          <input type="hidden" name="dir" value={params.ascending ? "asc" : "desc"} />
          <input type="hidden" name="size" value={params.size} />
          <button className={buttonVariants({ variant: "outline" })}>Apply</button>
          {filtered && <Link href={base} className="min-h-11 content-center px-2 text-sm font-semibold underline">Clear</Link>}
        </form>
      )}
      {error ? <EmptyState title="This could not be loaded">Please refresh in a moment.</EmptyState>
        : !rows.length ? <EmptyState title={filtered ? "Nothing matches these filters" : `Nothing in ${resource.title.toLowerCase()} yet`} />
        : (
          <DataGrid key={name} resource={name} total={total} search={toSearch(params)} bulk={bulk} categories={categories} collections={collections}
            columns={resource.columns.map((c) => ({
              key: c.key, label: c.label, hidden: c.hidden, sorted: params.sort === c.key ? (params.ascending ? "ascending" : "descending") : undefined,
              href: c.sort === false ? undefined : `${base}?${toSearch(params, { sort: c.key, ascending: params.sort === c.key ? !params.ascending : true, page: 1 })}`,
            }))}
            rows={rows.map((r) => ({ id: String(r[id]), label: String(r.title ?? r.name ?? r.reference ?? r[id]), href: openable ? `${base}/${encodeURIComponent(String(r[id]))}` : undefined,
              cells: resource.columns.map((c) => show(r[c.key], c)) }))} />
        )}
      {!error && total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p>Showing {((params.page - 1) * params.size + 1).toLocaleString("en-GH")}–{Math.min(params.page * params.size, total).toLocaleString("en-GH")} of {total.toLocaleString("en-GH")} {resource.title.toLowerCase()}</p>
          <nav aria-label="Pagination" className="flex flex-wrap gap-1 font-semibold">
            {params.page > 1 && <>{link(1, "First")}{link(params.page - 1, "Previous")}</>}
            {pageNumbers(params.page, pages).map((n) => link(n, String(n), n === params.page))}
            {params.page < pages && <>{link(params.page + 1, "Next")}{link(pages, "Last")}</>}
          </nav>
          <p className="flex items-center gap-1">Rows:{PAGE_SIZES.map((size) => (
            <Link key={size} href={`${base}?${toSearch(params, { size, page: 1 })}`} aria-current={size === params.size ? "true" : undefined}
              className="min-h-11 content-center rounded-control px-2 aria-[current=true]:font-bold aria-[current=true]:underline">{size}</Link>
          ))}</p>
        </div>
      )}
    </>
  );
}
