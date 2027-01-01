import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ImageIcon, Pencil, Plus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { EmptyState } from "@/components/storefront/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { bulkProducts } from "@/features/admin/actions";
import { BULK } from "@/features/admin/catalogue";
import { DeleteProduct } from "@/features/admin/delete-product";
import { control, ExportLink, Filters, PageHeader, Pager, Panel, table } from "@/features/admin/list";
import { filterProducts, free, listAllCategories, listAllProducts, paginate, productStock } from "@/features/admin/queries";
import { requirePermission } from "@/lib/auth";
import { DELIVERY_TYPES } from "@/lib/delivery";
import { cedis } from "@/lib/format";

export const metadata: Metadata = { title: "Products" };

export default async function Products({ searchParams }: PageProps<"/admin/products">) {
  const params = await searchParams;
  const { db } = await requirePermission("catalogue.manage", "/admin/products");
  const [products, categories] = await Promise.all([listAllProducts(db), listAllCategories(db)]);
  const result = paginate(filterProducts(products, params), params.page);

  return (
    <>
      <PageHeader title="Products" description="Everything you sell, with prices and free stock.">
        <ExportLink resource="products" params={params} />
        <Button asChild variant="outline"><Link href="/admin/products/import">Import review</Link></Button>
        <Button asChild><Link href="/admin/products/new"><Plus aria-hidden />Add product</Link></Button>
      </PageHeader>
      <Filters params={params} search="Name or stock code" selects={[
        { name: "status", label: "Draft and published", options: [["published", "Published"], ["draft", "Draft"], ["archived", "Archived"]] },
        { name: "availability", label: "Any availability", options: [["available", "Available"], ["preorder", "Pre-order"], ["out_of_stock", "Out of stock"]] },
        { name: "category", label: "Any category", options: categories.map((c) => [c.id, c.name]) },
        { name: "delivery", label: "Any delivery", options: Object.entries(DELIVERY_TYPES) },
        { name: "stock", label: "Any stock level", options: [["low", "Low stock"], ["out", "Out of stock"]] },
        { name: "sort", label: "Newest first", options: [["name", "By name"], ["price", "By price"]] },
      ]} />
      {!result.items.length ? <EmptyState title={products.length ? "No products match" : "No products yet"} /> : (
        <ActionForm action={bulkProducts}>
          <Panel>
            <div className="overflow-x-auto">
              <table className={table}>
                <thead><tr><th className="max-sm:hidden"><span className="sr-only">Select</span></th><th>Product</th><th className="max-md:hidden">Category</th><th className="max-sm:hidden">Price</th><th className="max-sm:hidden">Free stock</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
                <tbody>
                  {result.items.map((p) => {
                    const image = [...p.product_images].sort((a, b) => a.position - b.position)[0];
                    const stock = productStock(p);
                    const price = cedis(p.sale_price_minor ?? p.price_minor);
                    const count = p.product_variants.reduce((n, v) => n + free(v), 0);
                    return (
                      <tr key={p.id}>
                        <td className="w-10 max-sm:hidden"><input type="checkbox" name="id" value={p.id} aria-label={`Select ${p.name}`} className="size-5 accent-primary" /></td>
                        <td>
                          <Link href={`/admin/products/${p.id}`} className="flex min-w-0 items-center gap-3">
                            <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-control bg-muted">{image ? <Image src={image.url} alt="" fill sizes="48px" className="object-cover" /> : <ImageIcon aria-hidden className="size-5 text-muted-foreground" />}</span>
                            <span className="min-w-0">
                              <span className="block font-bold break-words">{p.name}</span>
                              <span className="block text-muted-foreground sm:hidden">{price} · {count} free</span>
                            </span>
                          </Link>
                        </td>
                        <td className="max-md:hidden">{categories.find((c) => c.id === p.category_id)?.name ?? "None"}</td>
                        <td className="font-semibold whitespace-nowrap max-sm:hidden">{price}</td>
                        <td className="max-sm:hidden">{count}</td>
                        <td>
                          <span className="flex flex-col items-start gap-1">
                            <Badge variant={p.status === "published" ? "available" : "neutral"}>{p.status}</Badge>
                            {p.availability === "preorder" ? <Badge variant="preorder">Pre-order</Badge> : stock !== "ok" && <Badge variant="info">{stock === "out" ? "Out of stock" : "Low stock"}</Badge>}
                          </span>
                        </td>
                        <td>
                          <span className="flex justify-end gap-1 max-sm:flex-col max-sm:items-end">
                            <Button asChild variant="ghost" size="icon"><Link href={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`}><Pencil aria-hidden /></Link></Button>
                            <DeleteProduct id={p.id} name={p.name} compact />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
          <div className="flex flex-wrap gap-2 max-sm:hidden">
            <select name="action" defaultValue="" aria-label="Action for the ticked products" className={control}>
              <option value="" disabled>With ticked products…</option>
              {Object.entries(BULK).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <input name="minimum" type="number" min="0.01" step="0.01" placeholder="Minimum GH₵" aria-label="Minimum delivery fee, for a custom minimum" className={`${control} w-40`} />
            <Button variant="outline">Apply</Button>
          </div>
        </ActionForm>
      )}
      <Pager base="/admin/products" params={params} {...result} />
    </>
  );
}
