"use client";
import { X } from "lucide-react";
import { useState, useTransition } from "react";
import { ImagePicker } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { DELIVERY_CHOICES, type DeliveryType } from "@/lib/delivery";
import { createProduct } from "./actions";
import { card, control } from "./list";

const label = "grid gap-1 text-sm font-semibold";
const box = `${control} w-full font-normal`;
const NEW = "new";

export function NewProductForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [images, setImages] = useState<{ url: string; publicId: string }[]>([]);
  const [availability, setAvailability] = useState<"available" | "preorder">("available");
  const [category, setCategory] = useState(categories.length ? "" : NEW);
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<DeliveryType>("standard");
  const [pending, start] = useTransition();

  return (
    <form method="post" className="grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const text = (name: string) => String(form.get(name) ?? "");
      setError("");
      start(async () => {
        const result = await createProduct({
          name: text("name"), price_minor: text("price"), sale_price_minor: text("sale_price"),
          category_id: category === NEW ? "" : category, new_category: category === NEW ? text("new_category") : "",
          availability, quantity: text("quantity"), ready_from: text("ready_from"), ready_to: text("ready_to"),
          delivery_type: delivery, delivery_min_minor: delivery === "custom" ? text("delivery_min") : "",
          description: text("description"), is_featured: form.has("is_featured"), publish: form.has("publish"), images,
        });
        if (result && !result.ok) setError(result.message);
      });
    }}>
      <section className={`${card} grid gap-3`}>
        <h2 className="font-bold">Pictures</h2>
        {images.length > 0 && (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {images.map((image, i) => (
              <li key={image.publicId} className="relative aspect-square overflow-hidden rounded-control border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- a preview of what was just uploaded */}
                <img src={image.url} alt={`Picture ${i + 1}`} className="size-full object-cover" />
                {i === 0 && <span className="absolute bottom-1 left-1 rounded-full bg-lime px-2 text-xs font-bold text-forest">Main</span>}
                <button type="button" onClick={() => setImages((all) => all.filter((x) => x !== image))} aria-label={`Remove picture ${i + 1}`} className="absolute top-0 right-0 grid size-11 place-items-center"><span className="grid size-7 place-items-center rounded-full bg-black/60 text-white"><X aria-hidden className="size-4" /></span></button>
              </li>
            ))}
          </ul>
        )}
        <ImagePicker disabled={images.length >= 10} onUploaded={(url, publicId) => setImages((all) => [...all, { url, publicId }].slice(0, 10))} />
      </section>

      <section className={`${card} grid gap-4`}>
        <label className={label}>Product name<input name="name" required maxLength={160} className={box} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Price in cedis<input name="price" required inputMode="decimal" placeholder="250" className={box} /></label>
          <label className={label}>Sale price (optional)<input name="sale_price" inputMode="decimal" className={box} /></label>
        </div>
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-semibold">Delivery</legend>
          {DELIVERY_CHOICES.map((c) => (
            <label key={c.value} className="flex cursor-pointer items-start gap-3 rounded-control border border-input p-3 has-checked:border-primary has-checked:bg-lime/20">
              <input type="radio" name="delivery" checked={delivery === c.value} onChange={() => setDelivery(c.value)} className="mt-1 size-5 accent-primary" />
              <span><span className="block font-semibold">{c.label}</span><span className="block text-sm text-muted-foreground">{c.hint}</span></span>
            </label>
          ))}
          {delivery === "custom" && <label className={label}>Minimum delivery fee in cedis<input name="delivery_min" required inputMode="decimal" className={box} /></label>}
        </fieldset>
        <label className={label}>Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={box}>
            <option value="">Choose a category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value={NEW}>+ New category</option>
          </select>
        </label>
        {category === NEW && <label className={label}>New category name<input name="new_category" maxLength={60} className={box} /></label>}

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-semibold">Can customers get it now?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([["available", "Available now", "It is in stock."], ["preorder", "Pre-order", "Customers pay first; it arrives later."]] as const).map(([value, title, hint]) => (
              <label key={value} className="flex cursor-pointer items-start gap-3 rounded-control border border-input p-3 has-checked:border-primary has-checked:bg-lime/20">
                <input type="radio" name="availability" value={value} checked={availability === value} onChange={() => setAvailability(value)} className="mt-1 size-5 accent-primary" />
                <span><span className="block font-semibold">{title}</span><span className="block text-sm text-muted-foreground">{hint}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {availability === "available" ? (
          <label className={label}>How many do you have?<input name="quantity" inputMode="numeric" placeholder="0" className={box} /></label>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Expected from (optional)<input type="date" name="ready_from" className={box} /></label>
            <label className={label}>Expected to (optional)<input type="date" name="ready_to" className={box} /></label>
          </div>
        )}
        <label className={label}>Description (optional)<textarea name="description" rows={4} maxLength={5000} className="w-full rounded-control border border-input bg-surface px-3 py-2 text-base font-normal" /></label>
        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" name="publish" defaultChecked className="size-5 accent-primary" />Show in the shop straight away</label>
        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" name="is_featured" className="size-5 accent-primary" />Feature on the homepage</label>
      </section>

      {error && <p role="alert" className="rounded-control bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Please wait…" : "Add product"}</Button>
    </form>
  );
}
