import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";
import { listCategories } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await listCategories();
  const roots = categories.filter((c) => !c.parent_id);
  return (
    <>
      <h1 className="text-2xl font-bold">Categories</h1>
      {roots.length ? (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {roots.map((root) => (
            <li key={root.id} className="rounded-card border bg-surface p-4">
              <Link href={`/category/${root.slug}`} className="font-display font-bold">{root.name}</Link>
              <ul className="mt-2 grid gap-1 text-sm text-muted-foreground">
                {categories.filter((c) => c.parent_id === root.id).map((c) => <li key={c.id}><Link href={`/category/${c.slug}`}>{c.name}</Link></li>)}
              </ul>
            </li>
          ))}
        </ul>
      ) : <EmptyState title="No categories yet">Categories appear here as soon as the shop publishes them.</EmptyState>}
    </>
  );
}
