"use client";
import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { saveProduct, type EditorState } from "./product-actions";
import { uploadFile } from "./upload-file";

export type EditorImage = { id?: string; url: string; publicId?: string; alt?: string };
/** One option as the inputs show it: money and numbers already as text. */
export type EditorOption = {
  id: string; sku: string; colour: string; size: string; price_minor: string; compare_at_minor: string; availability: string; stock: string;
  preorder_limit: string; expected_arrival_from: string; expected_arrival_to: string; preorder_message: string; preorder_terms: string;
  pickup_available: boolean; is_active: boolean;
};
export type EditorProduct = {
  id: string; status: string; title: string; slug: string; short_description: string; description: string; brand_id: string; item_condition: string;
  tags: string; specifications: string; seo_title: string; seo_description: string; is_featured: boolean;
};
type Choice = { id: string; label: string };

export const EMPTY_OPTION: EditorOption = { id: "", sku: "", colour: "", size: "", price_minor: "", compare_at_minor: "", availability: "in_stock", stock: "",
  preorder_limit: "", expected_arrival_from: "", expected_arrival_to: "", preorder_message: "", preorder_terms: "", pickup_available: true, is_active: true };

const box = "grid gap-3 rounded-card border bg-surface p-4";
const control = "min-h-11 w-full min-w-0 rounded-control border bg-surface px-3 py-2 text-base font-normal";
const label = "grid min-w-0 content-start gap-1 text-sm font-semibold";

function Option({ name, value, many, onRemove }: { name: string; value: EditorOption; many: boolean; onRemove?: () => void }) {
  const [availability, setAvailability] = useState(value.availability);
  const text = (field: keyof EditorOption, title: string, props: React.ComponentProps<"input"> = {}) => (
    <label className={label}>{title}<input name={`${name}.${field}`} defaultValue={String(value[field])} className={control} {...props} /></label>
  );
  return (
    <fieldset className="grid min-w-0 gap-3 rounded-control border p-3">
      <legend className="px-1 text-sm font-bold">{many ? "Option" : "Price and stock"}</legend>
      <input type="hidden" name="row" value={name} />
      <input type="hidden" name={`${name}.id`} value={value.id} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {text("price_minor", "Price (GH₵)", { inputMode: "decimal", required: true })}
        {text("compare_at_minor", "Original price (GH₵)", { inputMode: "decimal" })}
        {text("colour", "Colour")}
        {text("size", "Size")}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className={label}>Availability
          <select name={`${name}.availability`} value={availability} onChange={(e) => setAvailability(e.target.value)} className={control}>
            <option value="in_stock">Readily available</option><option value="preorder">Preorder</option>
            <option value="out_of_stock">Out of stock</option><option value="coming_soon">Coming soon</option>
          </select>
        </label>
        <input type="hidden" name={`${name}.stock_before`} value={value.stock || "0"} />
        {/* Kept in the form when hidden, so switching to preorder does not wipe the stock count. */}
        <label className={availability === "in_stock" ? label : "hidden"}>Stock on hand<input name={`${name}.stock`} defaultValue={value.stock} inputMode="numeric" className={control} /></label>
        {text("sku", "SKU (made for you if empty)")}
      </div>
      {availability === "preorder" && (
        <div className="grid gap-3 sm:grid-cols-3">
          {text("expected_arrival_from", "Expected arrival", { type: "date", required: true })}
          {text("expected_arrival_to", "Latest arrival (optional)", { type: "date" })}
          {text("preorder_limit", "Preorder limit (empty = no limit)", { inputMode: "numeric" })}
          <label className={`${label} sm:col-span-3`}>Message to customers<textarea name={`${name}.preorder_message`} defaultValue={value.preorder_message} rows={2} className={control} /></label>
          <label className={`${label} sm:col-span-3`}>Preorder terms<textarea name={`${name}.preorder_terms`} defaultValue={value.preorder_terms} rows={2} className={control} /></label>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name={`${name}.pickup_available`} value="on" defaultChecked={value.pickup_available} />Pickup available</label>
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name={`${name}.is_active`} value="on" defaultChecked={value.is_active} />On sale</label>
        {onRemove && <button type="button" onClick={onRemove} className="ml-auto min-h-11 underline">Remove option</button>}
      </div>
    </fieldset>
  );
}

export function ProductForm({ product, options, images, brands, categories, collections, chosen, collected, saved }: {
  product: EditorProduct; options: EditorOption[]; images: EditorImage[]; brands: Choice[]; categories: Choice[]; collections: Choice[];
  chosen: string[]; collected: string[]; saved: string;
}) {
  const [state, run, pending] = useActionState<EditorState, FormData>(saveProduct, {});
  const [rows, setRows] = useState(() => (options.length ? options : [EMPTY_OPTION]).map((value, n) => ({ key: `v${n}`, value })));
  const [next, setNext] = useState(rows.length);
  const [pictures, setPictures] = useState(images);
  const [upload, setUpload] = useState("");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      if ((e.target as Element).closest("a[href]") && !window.confirm("Leave without saving your changes?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [dirty]);

  async function add(input: HTMLInputElement) {
    const files = [...(input.files ?? [])].slice(0, 20 - pictures.length);
    if (!files.length) return;
    setBusy(true);
    const failed: string[] = [];
    for (const [n, file] of files.entries()) {
      setUpload(`Uploading ${n + 1} of ${files.length}…`);
      const result = await uploadFile(file, "images").catch(() => ({ message: `${file.name} could not be uploaded.` }));
      if ("message" in result) failed.push(result.message);
      else { setPictures((all) => [...all, result]); setDirty(true); }
    }
    setUpload(failed.length ? [...new Set(failed)].join(" ") : "Uploaded. Save the product to keep them.");
    setBusy(false);
    input.value = "";
  }

  const reorder = (from: number, to: number) => {
    setPictures((all) => { const copy = [...all]; copy.splice(to, 0, ...copy.splice(from, 1)); return copy; });
    setDirty(true);
  };

  // Submitted by hand so React does not clear the fields when the server reports a mistake.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    setDirty(false);
    startTransition(() => run(data));
  }

  const input = (name: keyof EditorProduct, title: string, props: React.ComponentProps<"input"> = {}) => (
    <label className={label}>{title}<input name={name} defaultValue={String(product[name])} className={control} {...props} /></label>
  );
  const area = (name: keyof EditorProduct, title: string, rowsCount = 3) => (
    <label className={label}>{title}<textarea name={name} defaultValue={String(product[name])} rows={rowsCount} className={control} /></label>
  );
  const boxes = (name: string, list: Choice[], on: string[]) => (
    <div className="flex flex-wrap gap-x-4">
      {list.map((c) => <label key={c.id} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name={name} value={c.id} defaultChecked={on.includes(c.id)} />{c.label}</label>)}
    </div>
  );
  const published = product.status === "published";

  return (
    <form onSubmit={submit} onChange={() => setDirty(true)} className="grid max-w-3xl gap-4">
      <input type="hidden" name="id" value={product.id} />
      {saved && <p role="status" className="rounded-control bg-muted p-3 text-sm font-semibold">{saved}</p>}

      <section className={box} aria-label="Product information">
        <h2 className="font-bold">Product information</h2>
        {input("title", "Product name", { required: true })}
        {area("short_description", "Short description (optional)", 2)}
        {area("description", "Full description (optional)", 5)}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>Brand
            <select name="brand_id" defaultValue={product.brand_id} className={control}>
              <option value="">No brand</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </label>
          <label className={label}>Condition
            <select name="item_condition" defaultValue={product.item_condition} className={control}>
              <option value="new">New</option><option value="refurbished">Refurbished</option><option value="used">Used</option>
            </select>
          </label>
        </div>
      </section>

      <section className={box} aria-label="Images">
        <h2 className="font-bold">Images</h2>
        {pictures.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pictures.map((p, n) => (
              <li key={p.id ?? p.url} className="grid content-start gap-1 text-sm">
                <input type="hidden" name="image" value={JSON.stringify(p)} />
                <span className="relative block aspect-square overflow-hidden rounded-control bg-muted">
                  {/^(\/(?![/\\])|https:\/\/res\.cloudinary\.com\/)/.test(p.url) && <Image src={p.url} alt={p.alt ?? ""} fill sizes="200px" className="object-cover" />}
                </span>
                {n === 0 ? <span className="min-h-11 content-center font-semibold">Main image</span>
                  : <button type="button" onClick={() => reorder(n, 0)} className="min-h-11 font-semibold underline">Make main</button>}
                <div className="flex justify-between">
                  <button type="button" aria-label={`Move image ${n + 1} earlier`} disabled={!n} onClick={() => reorder(n, n - 1)} className="size-11 rounded-control border disabled:opacity-40">←</button>
                  <button type="button" aria-label={`Remove image ${n + 1}`} onClick={() => { setPictures((all) => all.filter((_, i) => i !== n)); setDirty(true); }} className="min-h-11 px-1 underline">Remove</button>
                  <button type="button" aria-label={`Move image ${n + 1} later`} disabled={n === pictures.length - 1} onClick={() => reorder(n, n + 1)} className="size-11 rounded-control border disabled:opacity-40">→</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <label className={`${label} grid-cols-[minmax(0,1fr)]`}>Upload images (choose several, or drop them on the button)
          <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={(e) => add(e.currentTarget)} className="min-h-11 w-full min-w-0 text-sm font-normal" />
        </label>
        <p role="status" className="text-sm empty:hidden">{upload}</p>
      </section>

      <section className={box} aria-label="Price, options and stock">
        <h2 className="font-bold">Price, options and stock</h2>
        {rows.map((r) => <Option key={r.key} name={r.key} value={r.value} many={rows.length > 1}
          onRemove={!r.value.id && rows.length > 1 ? () => setRows((all) => all.filter((x) => x.key !== r.key)) : undefined} />)}
        <button type="button" onClick={() => { setRows((all) => [...all, { key: `v${next}`, value: { ...EMPTY_OPTION } }]); setNext(next + 1); setDirty(true); }}
          className="min-h-11 w-fit rounded-control border px-4 text-sm font-semibold">Add another size or colour</button>
        {rows.some((r) => r.value.id) && <p className="text-sm text-muted-foreground">To stop selling a saved option, untick On sale. Past orders keep it.</p>}
      </section>

      <section className={box} aria-label="Categories">
        <h2 className="font-bold">Categories</h2>
        {categories.length ? boxes("category", categories, chosen) : <p className="text-sm">No categories yet. <Link href="/admin/categories/new" className="underline">Add one</Link> before publishing.</p>}
        {collections.length > 0 && <><h3 className="text-sm font-bold">Collections</h3>{boxes("collection", collections, collected)}</>}
      </section>

      <details className={box}>
        <summary className="cursor-pointer font-bold">More details (optional)</summary>
        <div className="mt-3 grid gap-3">
          {input("slug", "Web address name (made from the name if empty)")}
          {input("tags", "Tags, separated by commas")}
          {area("specifications", "Specifications, one per line as Name: value", 4)}
          {input("seo_title", "Search title")}
          {area("seo_description", "Search description", 2)}
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" name="is_featured" defaultChecked={product.is_featured} />Featured</label>
        </div>
      </details>

      <p role="alert" className="text-sm font-semibold text-danger empty:hidden">{state.message}</p>
      <div className="sticky bottom-0 flex flex-wrap items-center gap-2 border-t bg-surface py-3">
        <Button type="submit" name="intent" value={published ? "save" : "published"} disabled={pending || busy}>{pending ? "Please wait…" : published ? "Save changes" : "Publish"}</Button>
        <Button type="submit" variant="outline" name="intent" value={published ? "hidden" : "draft"} disabled={pending || busy}>{published ? "Unpublish" : "Save draft"}</Button>
        {product.id && <Link href={`/admin/products/${product.id}/preview`} className="min-h-11 content-center rounded-control border px-4 text-sm font-semibold">Preview saved</Link>}
        <Link href="/admin/products" className="min-h-11 content-center px-3 text-sm font-semibold underline">Cancel</Link>
      </div>
    </form>
  );
}
