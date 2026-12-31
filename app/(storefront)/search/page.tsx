import type { Metadata } from "next";
import { ProductGrid } from "@/components/products/product-card";
import { EmptyState } from "@/components/storefront/empty-state";
import { listProducts } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  if (!q) return <EmptyState as="h1" title="What are you looking for?">Type in the search bar above.</EmptyState>;
  const { items, total, failed } = await listProducts({ q });
  return (
    <>
      <h1 className="text-2xl font-bold">{total} {total === 1 ? "result" : "results"} for “{q}”</h1>
      {items.length ? <ProductGrid products={items} /> : <EmptyState title={failed ? "Search is unavailable" : "No matches"}>Try a shorter or different word.</EmptyState>}
    </>
  );
}
