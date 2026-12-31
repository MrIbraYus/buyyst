import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/products/product-card";
import { EmptyState } from "@/components/storefront/empty-state";
import { listCategories, listProducts } from "@/features/catalogue/queries";

type Props = { params: Promise<{ slug: string }> };
const find = async (props: Props) => {
  const { slug } = await props.params;
  return (await listCategories()).find((c) => c.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const category = await find(props);
  return category ? { title: category.name, description: category.description ?? undefined, alternates: { canonical: `/category/${category.slug}` } } : {};
}

export default async function CategoryPage(props: Props) {
  const category = await find(props);
  if (!category) notFound();
  const { items } = await listProducts({ categoryId: category.id });
  return (
    <>
      <div><h1 className="text-2xl font-bold">{category.name}</h1><p className="text-sm text-muted-foreground">{category.description}</p></div>
      {items.length ? <ProductGrid products={items} /> : <EmptyState title="Nothing here yet" />}
    </>
  );
}
