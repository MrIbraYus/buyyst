import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { importProducts } from "@/features/admin/actions";
import { requirePermission } from "@/lib/security/guard";

export default async function ImportPage() {
  await requirePermission("catalogue.manage", "/admin/products/import");
  return (
    <>
      <PageTitle title="Import products" />
      <p className="max-w-xl text-sm">CSV with a header line: <code>title,sku,price,description</code>. Price is your selling price in cedis. Every product is created as a hidden draft for you to review. Only import content you have the right to use.</p>
      <ActionForm action={importProducts} submit="Import drafts" className="grid max-w-xl grid-cols-[minmax(0,1fr)] gap-3">
        <input type="file" name="file" accept=".csv,text/csv" required aria-label="CSV file" className="w-full min-w-0" />
      </ActionForm>
    </>
  );
}
