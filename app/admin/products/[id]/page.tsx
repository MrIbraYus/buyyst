import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { deleteRecord, duplicateProduct } from "@/features/admin/actions";
import { Arrivals } from "@/features/admin/arrivals";
import { fromMinor } from "@/features/admin/parse";
import { ProductForm, type EditorImage, type EditorOption, type EditorProduct } from "@/features/admin/product-form";
import { requirePermission } from "@/lib/security/guard";

type Row = Record<string, unknown>;
const text = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const money = (v: unknown) => (v === null || v === undefined ? "" : fromMinor(Number(v)));

export default async function ProductEditorPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; note?: string }> }) {
  const [{ id }, { saved, note }] = await Promise.all([params, searchParams]);
  const creating = id === "new";
  const { supabase } = await requirePermission("catalogue.manage", `/admin/products/${id}`);
  // A new product has no rows of its own yet; "none" matches nothing.
  const own = creating ? "00000000-0000-0000-0000-000000000000" : id;
  const [product, variants, images, chosen, collected, brands, categories, collections] = await Promise.all([
    creating ? { data: {} as Row } : supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("product_variants").select("*").eq("product_id", own).order("created_at"),
    supabase.from("product_images").select("id,url,alt").eq("product_id", own).order("sort_order"),
    supabase.from("product_categories").select("category_id").eq("product_id", own),
    supabase.from("collection_products").select("collection_id").eq("product_id", own),
    supabase.from("brands").select("id,name").order("name"),
    supabase.from("categories").select("id,name").order("name"),
    supabase.from("collections").select("id,title").order("title"),
  ]);
  if (!product.data) notFound();
  const ids = (variants.data ?? []).map((v) => (v as Row).id as string);
  const stock = new Map<string, number>();
  if (ids.length) {
    const { data } = await supabase.from("inventory").select("variant_id,on_hand").in("variant_id", ids);
    for (const row of (data ?? []) as { variant_id: string; on_hand: number }[]) stock.set(row.variant_id, row.on_hand);
  }

  const d = product.data as Row;
  const editing: EditorProduct = {
    id: creating ? "" : id, status: text(d.status) || "draft", title: text(d.title), slug: text(d.slug), short_description: text(d.short_description), description: text(d.description),
    brand_id: text(d.brand_id), item_condition: text(d.item_condition) || "new", tags: ((d.tags as string[] | null) ?? []).join(", "),
    specifications: Object.entries((d.specifications as Record<string, string> | null) ?? {}).map(([k, v]) => `${k}: ${v}`).join("\n"),
    seo_title: text(d.seo_title), seo_description: text(d.seo_description), is_featured: Boolean(d.is_featured),
  };
  const options: EditorOption[] = ((variants.data ?? []) as Row[]).map((v) => ({
    id: text(v.id), sku: text(v.sku), colour: text(v.colour), size: text(v.size), price_minor: money(v.price_minor), compare_at_minor: money(v.compare_at_minor),
    availability: text(v.availability), stock: text(stock.get(text(v.id))), preorder_limit: text(v.preorder_limit), expected_arrival_from: text(v.expected_arrival_from),
    expected_arrival_to: text(v.expected_arrival_to), preorder_message: text(v.preorder_message), preorder_terms: text(v.preorder_terms),
    pickup_available: v.pickup_available !== false, is_active: v.is_active !== false,
  }));
  const named = (rows: unknown, key: "name" | "title") => ((rows ?? []) as Record<string, string>[]).map((r) => ({ id: r.id, label: r[key] }));
  const message = !saved ? "" : note ? `Saved, but not published yet: ${note.replace(/^to publish, /, "")}.` : `Saved. This product is ${editing.status.replaceAll("_", " ")}.`;

  return (
    <>
      <PageTitle title={creating ? "New product" : "Edit product"} />
      <ProductForm key={saved ?? "first"} product={editing} options={options} images={(images.data ?? []) as EditorImage[]} saved={message}
        brands={named(brands.data, "name")} categories={named(categories.data, "name")} collections={named(collections.data, "title")}
        chosen={(chosen.data ?? []).map((r) => r.category_id as string)} collected={(collected.data ?? []).map((r) => r.collection_id as string)} />
      {!creating && <Arrivals variantIds={ids} />}
      {!creating && (
        <div className="grid max-w-3xl gap-3">
          <ActionForm action={duplicateProduct} submit="Duplicate as draft"><input type="hidden" name="product_id" value={id} /></ActionForm>
          <details className="rounded-card border p-4">
            <summary className="cursor-pointer font-semibold text-danger">Delete this product</summary>
            <p className="mt-2 text-sm">A product with stock records or orders cannot be deleted. Use Archive on the product list to take it off the shop.</p>
            <ActionForm action={deleteRecord} submit="Delete permanently" className="mt-3 grid gap-3">
              <input type="hidden" name="_resource" value="products" />
              <input type="hidden" name="_id" value={id} />
              <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" />I understand this cannot be undone.</label>
            </ActionForm>
          </details>
        </div>
      )}
    </>
  );
}
