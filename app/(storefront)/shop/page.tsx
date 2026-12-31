import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/products/product-card";
import { EmptyState } from "@/components/storefront/empty-state";
import { listProducts, PAGE_SIZE } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.min(Math.max(1, Number.parseInt((await searchParams).page ?? "1", 10) || 1), 10_000);
  const { items, total, failed } = await listProducts({ page });
  const pages = Math.ceil(total / PAGE_SIZE);
  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">All products</h1>
        <p className="text-sm text-muted-foreground">{total} {total === 1 ? "product" : "products"}</p>
      </div>
      {items.length ? <ProductGrid products={items} /> : (
        <EmptyState title={failed ? "Products could not be loaded" : "No products listed yet"}>{failed ? "Please refresh in a moment." : "Check back soon."}</EmptyState>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-4 text-sm font-semibold">
          {page > 1 && <Link href={`/shop?page=${page - 1}`}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={`/shop?page=${page + 1}`}>Next</Link>}
        </nav>
      )}
    </>
  );
}
