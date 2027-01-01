import type { Metadata } from "next";
import { PageHeader } from "@/features/admin/list";
import { NewProductForm } from "@/features/admin/new-product-form";
import { listAllCategories } from "@/features/admin/queries";
import { requirePermission } from "@/lib/auth";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProduct() {
  const { db } = await requirePermission("catalogue.manage", "/admin/products/new");
  const categories = (await listAllCategories(db)).filter((c) => !c.archived_at).map((c) => ({ id: c.id, name: c.name }));
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Add product" back={{ href: "/admin/products", label: "All products" }} />
      <NewProductForm categories={categories} />
    </div>
  );
}
