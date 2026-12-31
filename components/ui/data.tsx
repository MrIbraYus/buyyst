import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

export type Row = { key: string; href?: string; cells: React.ReactNode[] };

/** Stacks into labelled cards on phones and reads as a table from tablet up. */
export function DataTable({ columns, rows, empty, failed }: { columns: string[]; rows: Row[]; empty: string; failed?: boolean }) {
  if (failed) return <EmptyState title="This could not be loaded">Please refresh in a moment.</EmptyState>;
  if (!rows.length) return <EmptyState title={empty} />;
  return (
    <div className="overflow-x-auto rounded-card border bg-surface">
      <table className="w-full text-sm">
        <thead className="max-sm:sr-only"><tr>{columns.map((c) => <th key={c} scope="col" className="p-3 text-left font-semibold">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t max-sm:block max-sm:p-2">
              {r.cells.map((cell, i) => (
                <td key={i} data-label={columns[i]} className="p-3 align-top max-sm:flex max-sm:justify-between max-sm:gap-3 max-sm:p-1 max-sm:before:text-muted-foreground max-sm:before:content-[attr(data-label)]">
                  {i === 0 && r.href ? <Link href={r.href} className="font-semibold underline underline-offset-4">{cell}</Link> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
