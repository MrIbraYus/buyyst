import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Receipt } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { ProductImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { adjustStock, editImage, saveVariant } from "@/features/admin/actions";
import { DeleteProduct } from "@/features/admin/delete-product";
import { ProductForm } from "@/features/admin/forms";
import { card, control, PageHeader } from "@/features/admin/list";
import { free, listAllCategories } from "@/features/admin/queries";
import { myPermissions, requirePermission } from "@/lib/auth";
import { row } from "@/lib/db";
import type { Product, Variant } from "@/lib/types";

export const metadata: Metadata = { title: "Product" };

const cedisText = (minor: number | null | undefined) => (minor == null ? "" : String(minor / 100));

function VariantFields({ variant }: { variant?: Variant }) {
  const field = (name: string, label: string, value: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="grid gap-1 text-sm font-semibold">{label}<input name={name} defaultValue={value} className={`${control} w-full font-normal`} {...extra} /></label>
  );
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {field("sku", "Stock code", variant?.sku ?? "", { required: true })}
      {field("options", "Options", Object.entries(variant?.options ?? {}).map(([k, v]) => `${k}: ${v}`).join(", "), { placeholder: "Size: M, Colour: Red" })}
      {field("price_minor", "Own price in cedis (optional)", cedisText(variant?.price_minor), { inputMode: "decimal" })}
      {field("sale_price_minor", "Own sale price (optional)", cedisText(variant?.sale_price_minor), { inputMode: "decimal" })}
      {field("low_stock_at", "Warn when free stock is at", String(variant?.low_stock_at ?? 3), { type: "number", min: 0 })}
      <label className="flex min-h-11 items-center gap-3 self-end text-sm font-semibold"><input type="checkbox" name="is_active" value="true" defaultChecked={variant?.is_active ?? true} className="size-5 accent-primary" />Can be bought</label>
    </div>
  );
}

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const { db } = await requirePermission("catalogue.manage", `/admin/products/${encodeURIComponent(id)}`);
  const product = await row<Product>(db, "products", id);
  if (!product) notFound();
  const categories = (await listAllCategories(db)).filter((c) => !c.archived_at || c.id === product.category_id);
  const mine = await myPermissions();
  const canStock = mine.includes("inventory.manage");

  return (
    <div className="space-y-6">
      <PageHeader title={product.name} back={{ href: "/admin/products", label: "All products" }}>
        {product.status === "published" && <Button asChild variant="outline"><Link href={`/product/${product.slug}`}><ExternalLink aria-hidden />View in the shop</Link></Button>}
        {mine.includes("orders.manage") && <Button asChild variant="outline"><Link href={`/admin/purchases?product=${product.id}`}><Receipt aria-hidden />Who bought it</Link></Button>}
        <DeleteProduct id={product.id} name={product.name} />
      </PageHeader>
      {!categories.length && <p className={card}>Add a <Link href="/admin/categories" className="underline">category</Link> first; a product needs one before it can be published.</p>}
          <section className={card}>
            <h2 className="mb-3 font-bold">Images</h2>
            <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[...product.product_images].sort((a, b) => a.position - b.position).map((image, i, all) => (
                <li key={image.id}>
                  <span className="relative block aspect-square overflow-hidden rounded-control bg-muted"><Image src={image.url} alt={image.alt} fill sizes="200px" className="object-cover" /></span>
                  <form action={editImage.bind(null, product.id)} className="mt-1 flex justify-between">
                    <input type="hidden" name="image" value={image.id} />
                    <Button variant="ghost" name="edit" value="up" disabled={i === 0} aria-label="Move earlier">←</Button>
                    <Button variant="ghost" name="edit" value="remove" className="text-destructive">Remove</Button>
                    <Button variant="ghost" name="edit" value="down" disabled={i === all.length - 1} aria-label="Move later">→</Button>
                  </form>
                </li>
              ))}
            </ul>
            <ProductImageUpload productId={product.id} />
          </section>
      <section className={card}>
        <ProductForm key={product.updated_at} id={product.id} categories={categories} values={{
          name: product.name, slug: product.slug, category_id: product.category_id ?? "", short_description: product.short_description, description: product.description,
          price_minor: cedisText(product.price_minor), sale_price_minor: cedisText(product.sale_price_minor), availability: product.availability,
          delivery_type: product.delivery_type ?? "standard", delivery_min_minor: cedisText(product.delivery_min_minor),
          ready_from: product.ready_from ?? "", ready_to: product.ready_to ?? "", is_featured: product.is_featured, status: product.status,
        }} />
      </section>
          <section className="space-y-3">
            <h2 className="font-bold">Variants and stock</h2>
            {[...product.product_variants].sort((a, b) => a.position - b.position).map((v) => (
              <details key={v.id} className={card} open={product.product_variants.length === 1}>
                <summary className="cursor-pointer font-semibold">{Object.values(v.options).join(" · ") || v.sku}{!v.is_active && " (off)"}
                  <span className="block text-sm font-normal text-muted-foreground">{v.stock_on_hand} in stock, {v.stock_reserved} reserved, {free(v)} free</span></summary>
                <ActionForm action={saveVariant.bind(null, product.id, v.id)} className="mt-3">
                  <VariantFields variant={v} />
                  <Button variant="outline">Save variant</Button>
                </ActionForm>
                {canStock && (
                  <div className="mt-4 border-t pt-3">
                    <ActionForm action={adjustStock.bind(null, v.id)} className="flex flex-wrap items-end gap-2">
                      <label className="grid gap-1 text-sm font-semibold">Add or remove<input name="delta" type="number" required placeholder="5 or -2" className={`${control} w-28`} /></label>
                      <label className="grid flex-1 gap-1 text-sm font-semibold">Reason<input name="reason" required minLength={3} maxLength={200} className={control} /></label>
                      <Button>Change stock</Button>
                    </ActionForm>
                  </div>
                )}
              </details>
            ))}
            <details className={card}>
              <summary className="cursor-pointer font-semibold">Add a variant</summary>
              <ActionForm key={product.product_variants.length} action={saveVariant.bind(null, product.id, null)} className="mt-3">
                <VariantFields />
                <Button>Add variant</Button>
              </ActionForm>
            </details>
          </section>
    </div>
  );
}
