import type { Metadata } from "next";
import { CategoryTiles } from "@/components/storefront/category-tiles";
import { EmptyState } from "@/components/storefront/empty-state";
import { listCategories } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Categories" };

export default async function Categories() {
  const categories = await listCategories();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <h1 className="mb-5 text-2xl font-bold text-heading">Categories</h1>
      {categories.length ? <CategoryTiles categories={categories} /> : <EmptyState title="No categories yet" />}
    </div>
  );
}
