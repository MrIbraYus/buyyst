import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { SlidersHorizontal, Search, Store, Tag } from "lucide-react";
import { EmptyState } from "@/components/storefront/empty-state";
import { ProductGrid } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { shopParams, SORTS, type ShopParams } from "@/features/catalogue/params";
import { listCategories, listProducts, PAGE_SIZE } from "@/features/catalogue/queries";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Shop" };

const select = "h-12 w-full rounded-control border border-input bg-surface px-3 text-base";

function pageLink(params: ShopParams, page: number) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, page })) if (value !== undefined) query.set(key, String(value));
  return `/shop?${query}`;
}

export default async function Shop({ searchParams }: PageProps<"/shop">) {
  const params = shopParams.parse(await searchParams);
  const [{ products, total }, categories] = await Promise.all([listProducts(params), listCategories()]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const category = categories.find((c) => c.slug === params.category);
  const title = params.q ? `Results for “${params.q}”` : category?.name ?? (params.offers ? "Special offers" : params.featured ? "Featured" : "Shop");
  const filtered = [params.category, params.availability, params.min, params.max].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <PageHeader icon={params.offers ? Tag : params.q ? Search : Store} title={title} className="mb-0" />

      <details className="group mt-4 rounded-card border bg-surface">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold">
          <SlidersHorizontal aria-hidden className="size-5" /> Filter and sort{filtered > 0 && ` (${filtered})`}
        </summary>
        {/* The key resets the fields when a link changes the filters. */}
        <Form key={JSON.stringify(params)} action="/shop" className="grid gap-4 border-t p-4 sm:grid-cols-2 lg:grid-cols-5">
          {params.q && <input type="hidden" name="q" value={params.q} />}
          {params.offers && <input type="hidden" name="offers" value="1" />}
          {params.featured && <input type="hidden" name="featured" value="1" />}
          <Label className="grid gap-1.5">Category
            <select name="category" defaultValue={params.category ?? ""} className={select}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </Label>
          <Label className="grid gap-1.5">Availability
            <select name="availability" defaultValue={params.availability ?? ""} className={select}>
              <option value="">Any</option><option value="available">Available now</option><option value="preorder">Pre-order</option>
            </select>
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <Label className="grid gap-1.5">Min GH₵<Input name="min" type="number" min="1" step="any" inputMode="decimal" defaultValue={params.min} /></Label>
            <Label className="grid gap-1.5">Max GH₵<Input name="max" type="number" min="1" step="any" inputMode="decimal" defaultValue={params.max} /></Label>
          </div>
          <Label className="grid gap-1.5">Sort by
            <select name="sort" defaultValue={params.sort} className={select}>
              {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Label>
          <div className="flex items-end gap-2">
            <Button type="submit" className="flex-1">Apply</Button>
            <Button asChild variant="outline"><Link href="/shop">Clear</Link></Button>
          </div>
        </Form>
      </details>

      <div className="mt-6">
        {products.length ? <ProductGrid products={products} eager={4} /> : (
          <EmptyState title="Nothing matches"><Link href="/shop" className="font-semibold underline">Clear the search and filters</Link></EmptyState>
        )}
      </div>

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-3">
          {params.page > 1 && <Button asChild variant="outline"><Link href={pageLink(params, params.page - 1)}>Previous</Link></Button>}
          <span className="text-sm">Page {params.page} of {pages}</span>
          {params.page < pages && <Button asChild variant="outline"><Link href={pageLink(params, params.page + 1)}>Next</Link></Button>}
        </nav>
      )}
    </div>
  );
}
