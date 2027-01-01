import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";
import { PageHeader, Panel, table } from "@/features/admin/list";
import { requirePermission } from "@/lib/auth";
import { row } from "@/lib/db";
import { moment } from "@/lib/format";
import type { ImportReport } from "@/lib/types";

export const metadata: Metadata = { title: "Import review" };

export default async function ImportReview() {
  const { db } = await requirePermission("catalogue.manage", "/admin/products/import");
  const report = await row<ImportReport>(db, "import_reports", "latest");
  return (
    <>
      <PageHeader title="Import review" description={report ? `${report.file}, ${report.applied ? "imported" : "checked only"} ${moment(report.created_at)}` : "What the last spreadsheet import did."} back={{ href: "/admin/products", label: "All products" }} />
      {!report ? <EmptyState title="Nothing has been imported yet" /> : (
        <div className="space-y-5">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.entries(report.counts).map(([label, n]) => <div key={label} className="rounded-card border bg-surface p-4"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-2xl font-bold">{n}</dd></div>)}
          </dl>
          <p className="text-sm">New products are hidden. <Link href="/admin/products?status=draft" className="font-semibold underline">Review drafts</Link>, then tick and publish the ones you have checked.</p>
          {report.checks.length > 0 && <Panel title="Check before publishing"><ul className="list-disc space-y-1 p-4 pl-8 text-sm">{report.checks.map((c) => <li key={c}>{c}</li>)}</ul></Panel>}
          {report.issues.length > 0 && (
            <Panel title="Conflicts and missing pictures">
              <div className="overflow-x-auto">
                <table className={table}>
                  <thead><tr><th>Code</th><th>Product</th><th>Problem</th></tr></thead>
                  <tbody>{report.issues.map((i) => <tr key={`${i.code}-${i.problem}`}><td>{i.code}</td><td>{i.name}</td><td>{i.problem}</td></tr>)}</tbody>
                </table>
              </div>
            </Panel>
          )}
        </div>
      )}
    </>
  );
}
