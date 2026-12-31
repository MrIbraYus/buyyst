"use client";
import { Heart, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AVAILABILITY_LABEL, canPurchase, type Availability } from "@/features/catalogue/availability";
import { formatMoney } from "@/lib/utilities/money";
import { addToCart, wishlistStore } from "./local-list";

export type VariantOption = { id: string; colour: string | null; size: string | null; price_minor: number; availability: Availability; expected_arrival_from: string | null; expected_arrival_to: string | null; preorder_message: string | null; preorder_terms: string | null };

export function PurchasePanel({ productId, title, variants }: { productId: string; title: string; variants: VariantOption[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState((variants.find((v) => canPurchase(v.availability)) ?? variants[0])?.id);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");
  const wished = wishlistStore.useItems()?.includes(productId) ?? false;
  const variant = variants.find((v) => v.id === selected);
  if (!variant) return <p className="rounded-control bg-muted p-3 text-sm">This product has no options on sale.</p>;
  const buyable = canPurchase(variant.availability);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setNotice("Link copied."); }
    } catch {
      // The visitor closed the share sheet or the browser blocked the clipboard.
    }
  };

  return (
    <div className="grid gap-4">
      <p className="text-3xl font-bold">{formatMoney(variant.price_minor)}</p>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold">Options</legend>
        <div className="flex flex-wrap gap-2">
          {variants.map((v) => (
            <label key={v.id} className="cursor-pointer rounded-control border bg-surface px-3 py-2 text-sm has-checked:border-primary has-checked:bg-accent has-checked:text-accent-foreground">
              <input type="radio" name="variant" value={v.id} checked={v.id === selected} onChange={() => { setSelected(v.id); setNotice(""); }} className="sr-only" />
              {[v.colour, v.size].filter(Boolean).join(" · ") || "Standard"}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-sm font-semibold">{AVAILABILITY_LABEL[variant.availability]}</p>
      {variant.availability === "preorder" && (
        <div className="rounded-control border-l-4 border-tangerine bg-muted p-3 text-sm">
          <p className="font-semibold">This is a preorder</p>
          <p>{variant.expected_arrival_from ? `Expected ${variant.expected_arrival_from}${variant.expected_arrival_to ? ` to ${variant.expected_arrival_to}` : ""}` : "Arrival date to be confirmed"}</p>
          {variant.preorder_message && <p>{variant.preorder_message}</p>}
          {variant.preorder_terms && <p className="text-muted-foreground">{variant.preorder_terms}</p>}
        </div>
      )}
      <label className="flex items-center gap-3 text-sm font-semibold">Quantity
        <input type="number" min={1} max={99} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(99, Math.trunc(Number(e.target.value)) || 1)))} className="min-h-11 w-20 rounded-control border bg-surface px-3" />
      </label>
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] flex gap-2 bg-background py-2 lg:static">
        <Button className="flex-1" variant="outline" disabled={!buyable} onClick={() => { addToCart(variant.id, quantity); setNotice("Added to your cart."); }}>Add to cart</Button>
        <Button className="flex-1" disabled={!buyable} onClick={() => { addToCart(variant.id, quantity); router.push("/cart"); }}>Buy now</Button>
      </div>
      <p role="status" className="min-h-5 text-sm font-semibold">{notice}</p>
      <div className="flex gap-2">
        <Button variant="outline" aria-pressed={wished} onClick={() => wishlistStore.write((all) => (wished ? all.filter((i) => i !== productId) : [...all, productId]))}>
          <Heart aria-hidden className={`size-4 ${wished ? "fill-current" : ""}`} />{wished ? "Saved" : "Wishlist"}
        </Button>
        <Button variant="outline" onClick={share}><Share2 aria-hidden className="size-4" />Share</Button>
      </div>
    </div>
  );
}
