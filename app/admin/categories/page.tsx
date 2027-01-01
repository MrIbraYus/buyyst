import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowUp, FolderTree, Plus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { ImageField } from "@/components/image-upload";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { changeCategory, saveCategory } from "@/features/admin/actions";
import { card, control, PageHeader, Pager } from "@/features/admin/list";
import { listAllCategories, listAllProducts, paginate } from "@/features/admin/queries";
import { requirePermission } from "@/lib/auth";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Categories" };

function Fields({ category }: { category?: Category }) {
  return (
    <>
      <label className="grid gap-1 text-sm font-semibold">Name<input name="name" required maxLength={60} defaultValue={category?.name} className={control} /></label>
      <label className="grid gap-1 text-sm font-semibold">Web address (optional)<input name="slug" maxLength={80} defaultValue={category?.slug} className={control} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <ImageField folder="categories" name="icon_url" label="Icon" url={category?.icon_url ?? ""} />
        <ImageField folder="categories" name="image_url" label="Image" url={category?.image_url ?? ""} />
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" name="is_active" value="true" defaultChecked={category?.is_active ?? true} className="size-5 accent-primary" />Show in the shop</label>
    </>
  );
}

export default async function Categories({ searchParams }: PageProps<"/admin/categories">) {
  const params = await searchParams;
  const { db } = await requirePermission("catalogue.manage", "/admin/categories");
  const [categories, products] = await Promise.all([listAllCategories(db), listAllProducts(db)]);

  const result = paginate(categories, params.page);

  return (
    <div className="space-y-3">
      <PageHeader title="Categories" description="How products are grouped in the shop." />
      <details className={card} open={!categories.length}>
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><Plus aria-hidden className="size-5" />Add a category</summary>
        <ActionForm key={categories.length} action={saveCategory.bind(null, null)} className="mt-3"><Fields /><Button>Add category</Button></ActionForm>
      </details>
      {!categories.length && <EmptyState title="No categories yet">Add one before publishing products.</EmptyState>}
      {result.items.map((c, n) => {
        const i = result.from - 1 + n;
        return (
        <details key={c.id} className={card}>
          <summary className="flex cursor-pointer items-center gap-3">
            <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-control bg-muted">{c.icon_url || c.image_url ? <Image src={c.icon_url || c.image_url!} alt="" fill sizes="48px" className="object-cover" /> : <FolderTree aria-hidden className="size-5 text-muted-foreground" />}</span>
            <span className="min-w-0">
              <span className="font-semibold">{c.name}</span>{c.archived_at ? " (archived)" : !c.is_active && " (hidden)"}
              <span className="block truncate text-sm text-muted-foreground">/shop?category={c.slug} · {products.filter((p) => p.category_id === c.id).length} products</span>
            </span>
          </summary>
          <ActionForm action={saveCategory.bind(null, c.id)} className="mt-3"><Fields category={c} /><Button>Save category</Button></ActionForm>
          <form action={changeCategory} className="mt-3 flex flex-wrap gap-2 border-t pt-3">
            <input type="hidden" name="id" value={c.id} />
            <Button variant="outline" name="edit" value="up" disabled={i === 0}><ArrowUp aria-hidden />Move up</Button>
            <Button variant="outline" name="edit" value="down" disabled={i === categories.length - 1}><ArrowDown aria-hidden />Move down</Button>
            <Button variant="ghost" name="edit" value={c.archived_at ? "restore" : "archive"}>{c.archived_at ? "Restore" : "Archive"}</Button>
          </form>
        </details>
        );
      })}
      <Pager base="/admin/categories" params={params} {...result} />
    </div>
  );
}
