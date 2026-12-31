"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { bulkRecords, type State } from "./actions";
import type { BulkAction } from "./resources";

type GridColumn = { key: string; label: string; hidden?: boolean; href?: string; sorted?: "ascending" | "descending" };
type GridRow = { id: string; label: string; href?: string; cells: React.ReactNode[] };

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const stored = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };

export function DataGrid({ resource, columns, rows, bulk, total, search, categories, collections }: {
  resource: string; columns: GridColumn[]; rows: GridRow[]; bulk: BulkAction[]; total: number; search: string; categories: [string, string][]; collections: [string, string][];
}) {
  const router = useRouter();
  const key = `buyyst-cols-${resource}`;
  const raw = useSyncExternalStore(subscribe, () => stored(key), () => null);
  const hidden = new Set<string>(raw ? (JSON.parse(raw) as string[]) : columns.filter((c) => c.hidden).map((c) => c.key));
  const toggleColumn = (column: string) => {
    if (!hidden.delete(column)) hidden.add(column);
    localStorage.setItem(key, JSON.stringify([...hidden]));
    listeners.forEach((l) => l());
  };
  const [selected, setSelected] = useState<string[]>([]);
  const [allMatching, setAllMatching] = useState(false);
  const [action, setAction] = useState("");
  const [state, run, pending] = useActionState<State, FormData>(async (previous, form) => {
    const result = await bulkRecords(previous, form);
    if (result.done) { setSelected([]); setAllMatching(false); setAction(""); }
    return result;
  }, {});
  // Ignore selections left over from another page or filter.
  const chosen = selected.filter((id) => rows.some((r) => r.id === id));
  const everyRow = chosen.length === rows.length;
  const current = bulk.find((b) => b.value === action);
  const count = allMatching ? total : chosen.length;
  const control = "min-h-11 rounded-control border bg-surface px-3 text-sm";
  const visible = columns.map((c, i) => ({ ...c, i })).filter((c) => !hidden.has(c.key));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {bulk.length > 0 && (
          <label className="flex min-h-11 items-center gap-2 font-semibold">
            <input type="checkbox" checked={everyRow} onChange={() => { setSelected(everyRow ? [] : rows.map((r) => r.id)); setAllMatching(false); }} />Select this page
          </label>
        )}
        <button type="button" onClick={() => router.refresh()} className={control}>Refresh</button>
        <details className="relative">
          <summary className={`${control} flex cursor-pointer list-none items-center`}>Columns</summary>
          <div className="absolute z-20 mt-1 grid max-h-72 min-w-48 gap-1 overflow-y-auto rounded-card border bg-surface p-3 shadow-lg">
            {columns.map((c) => <label key={c.key} className="flex gap-2"><input type="checkbox" checked={!hidden.has(c.key)} onChange={() => toggleColumn(c.key)} />{c.label}</label>)}
          </div>
        </details>
      </div>
      {(count > 0 || state.message) && bulk.length > 0 && (
        <form onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); startTransition(() => run(form)); }} className="grid gap-2 rounded-card border bg-muted p-3 text-sm">
          <input type="hidden" name="_resource" value={resource} />
          <input type="hidden" name="_search" value={search} />
          <input type="hidden" name="_scope" value={allMatching ? "all" : "selected"} />
          {!allMatching && chosen.map((id) => <input key={id} type="hidden" name="id" value={id} />)}
          {count > 0 && (
            <>
              <p className="font-semibold">{allMatching ? `All ${total} records matching these filters are selected.` : `${count} selected on this page.`}{" "}
                {everyRow && total > rows.length && total <= 500 && !allMatching && <button type="button" className="underline" onClick={() => setAllMatching(true)}>Select all {total} matching</button>}
                {allMatching && <button type="button" className="underline" onClick={() => setAllMatching(false)}>Only this page</button>}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <select name="_action" value={action} onChange={(e) => setAction(e.target.value)} aria-label="Bulk action" required className={control}>
                  <option value="">Bulk action…</option>
                  {bulk.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
                </select>
                {current?.input === "percent" && <input name="_value" type="number" min={-90} max={500} step={1} required aria-label="Percentage" placeholder="e.g. 10 or -5" className={control} />}
                {current?.input === "date" && <input name="_value" type="date" required aria-label="Date" className={control} />}
                {current && ["select", "category", "collection"].includes(current.input ?? "") && (
                  <select name="_value" required aria-label="Value" className={control}>
                    <option value="">Choose…</option>
                    {(current.input === "category" ? categories : current.input === "collection" ? collections : current.options!).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                )}
                {current && <label className="flex gap-2"><input type="checkbox" name="_confirm" required />Apply to {count} record{count === 1 ? "" : "s"}{current.danger ? " (cannot be undone)" : ""}</label>}
                <Button type="submit" disabled={pending || !action}>{pending ? "Working…" : "Apply"}</Button>
              </div>
            </>
          )}
          <p role="status" className="font-semibold whitespace-pre-line empty:hidden">{state.message}</p>
        </form>
      )}
      <div className="overflow-x-auto rounded-card border bg-surface">
        <table className="w-full text-sm">
          <thead className="max-sm:sr-only">
            <tr>
              {bulk.length > 0 && <th scope="col" className="w-10 p-3"><span className="sr-only">Select</span></th>}
              {visible.map((c) => (
                <th key={c.key} scope="col" aria-sort={c.sorted} className="p-3 text-left font-semibold whitespace-nowrap">
                  {c.href ? <Link href={c.href} className="hover:underline">{c.label}{c.sorted === "ascending" ? " ↑" : c.sorted === "descending" ? " ↓" : ""}</Link> : c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t max-sm:block max-sm:p-2">
                {bulk.length > 0 && (
                  <td className="p-3 align-top max-sm:block max-sm:p-1">
                    <input type="checkbox" aria-label={`Select ${r.label}`} checked={allMatching || chosen.includes(r.id)}
                      onChange={() => { setAllMatching(false); setSelected(chosen.includes(r.id) ? chosen.filter((x) => x !== r.id) : [...chosen, r.id]); }} />
                  </td>
                )}
                {visible.map((c, position) => {
                  // The first text column opens the record.
                  const opens = r.href && position === (visible[0]?.key === "image_url" ? 1 : 0);
                  return (
                    <td key={c.key} data-label={c.label} className="p-3 align-top max-sm:flex max-sm:justify-between max-sm:gap-3 max-sm:p-1 max-sm:before:text-muted-foreground max-sm:before:content-[attr(data-label)]">
                      {opens ? <Link href={r.href!} className="font-semibold underline underline-offset-4">{r.cells[c.i]}</Link> : r.cells[c.i]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
