import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const control = "h-11 rounded-control border border-input bg-surface px-3 text-base";
export const card = "rounded-card border bg-surface p-4";
export const table = "w-full text-left text-sm [&_td]:px-2 [&_td]:py-3 sm:[&_td]:px-4 [&_th]:px-2 [&_th]:py-3 sm:[&_th]:px-4 [&_th]:text-xs [&_th]:font-bold [&_th]:text-muted-foreground [&_th]:uppercase [&_tbody_tr]:border-t [&_tbody_tr:hover]:bg-muted/50";

type Params = Record<string, string | string[] | undefined>;

const query = (params: Params, extra: Record<string, string> = {}) =>
  new URLSearchParams(Object.entries({ ...params, ...extra }).filter((e): e is [string, string] => typeof e[1] === "string" && e[1] !== "")).toString();

export function PageHeader({ title, description, back, children }: { title: string; description?: React.ReactNode; back?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {back && <Link href={back.href} className="mb-1 inline-flex items-center gap-1 py-1 text-sm font-semibold text-muted-foreground hover:text-heading"><ChevronLeft aria-hidden className="size-4" />{back.label}</Link>}
        <h1 className="text-2xl font-bold break-words text-heading lg:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

/** A card with a heading. Wide tables scroll inside it, never the page. */
export function Panel({ title, action, className, children }: { title?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0 overflow-hidden rounded-card border bg-surface", className)}>
      {title && <div className="flex min-h-14 items-center justify-between gap-3 border-b px-4 py-2"><h2 className="font-bold">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

/** Search, drop-downs and dates that work without scripts. */
export function Filters({ params, search, selects, dates }: {
  params: Params; search: string;
  selects: { name: string; label: string; options: [string, string][] }[];
  dates?: boolean;
}) {
  const value = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  return (
    <form key={query(params)} className="mb-4 flex flex-wrap gap-2 rounded-card border bg-surface p-3">
      <label className="relative min-w-48 flex-1">
        <Search aria-hidden className="absolute top-3 left-3 size-5 text-muted-foreground" />
        <input type="search" name="q" defaultValue={value("q")} placeholder={search} aria-label={search} className={`${control} w-full pl-10`} />
      </label>
      {selects.map((s) => (
        <select key={s.name} name={s.name} defaultValue={value(s.name)} aria-label={s.label} className={`${control} max-w-full min-w-0 max-sm:flex-1`}>
          <option value="">{s.label}</option>
          {s.options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      ))}
      {dates && (["from", "to"] as const).map((name) => (
        <label key={name} className="flex items-center gap-2 text-sm">{name === "from" ? "From" : "To"}<input type="date" name={name} defaultValue={value(name)} className={control} /></label>
      ))}
      <Button type="submit">Apply</Button>
    </form>
  );
}

/** First, last, the current page and its neighbours; a gap stands for the rest. */
export const pageNumbers = (page: number, pages: number): (number | "gap")[] => {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return shown.flatMap((n, i) => (i && n - shown[i - 1] > 1 ? ["gap" as const, n] : [n]));
};

export function Pager({ base, params, page, pages, total, from, to, name = "page" }: {
  base: string; params: Params; page: number; pages: number; total: number; from: number; to: number; name?: string;
}) {
  if (!total) return null;
  const href = (n: number) => `${base}?${query(params, { [name]: String(n) })}`;
  const arrow = (n: number, label: string, icon: React.ReactNode) =>
    n < 1 || n > pages
      ? <Button variant="outline" size="icon" disabled aria-label={label}>{icon}</Button>
      : <Button asChild variant="outline" size="icon"><Link href={href(n)} aria-label={label} scroll={false}>{icon}</Link></Button>;
  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">Showing {from}–{to} of {total}</span>
      {pages > 1 && (
        <span className="flex flex-wrap items-center gap-1">
          {arrow(page - 1, "Previous page", <ChevronLeft aria-hidden />)}
          {pageNumbers(page, pages).map((n, i) => n === "gap" ? <span key={`gap${i}`} className="px-1">…</span> : (
            <Button key={n} asChild variant={n === page ? "default" : "ghost"} size="icon">
              <Link href={href(n)} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`} scroll={false}>{n}</Link>
            </Button>
          ))}
          {arrow(page + 1, "Next page", <ChevronRight aria-hidden />)}
        </span>
      )}
    </nav>
  );
}

export function ExportLink({ resource, params }: { resource: "orders" | "products"; params: Params }) {
  // A plain link: this is a file download, not a page.
  return <Button asChild variant="outline"><a href={`/admin/export/${resource}?${query(params)}`} download><Download aria-hidden />Export CSV</a></Button>;
}
