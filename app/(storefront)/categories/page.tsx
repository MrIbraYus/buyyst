import type { Metadata } from "next";
import { CategoryTiles } from "@/components/storefront/category-tiles";
import { EmptyState } from "@/components/storefront/empty-state";
import { listCategories } from "@/features/catalogue/queries";
import { LayoutGrid } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Categories" };

export default async function Categories() {
  const categories = await listCategories();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <PageHeader icon={LayoutGrid} title="Categories" text="Find what you need by type." />
      {categories.length ? <CategoryTiles categories={categories} /> : <EmptyState icon={LayoutGrid} title="No categories yet" />}
    </div>
  );
}
