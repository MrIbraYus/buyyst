import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/storefront/empty-state";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { toggleWishlist } from "@/features/cart/actions";
import { wishlist } from "@/features/cart/queries";
import { listProductsByIds } from "@/features/catalogue/queries";
import { requireUser } from "@/lib/auth";
import { Heart } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default async function Wishlist() {
  const { db, user } = await requireUser("/wishlist");
  const products = await listProductsByIds(await wishlist(db, user.id));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <PageHeader icon={Heart} title="Wishlist" text={products.length ? `${products.length} saved for later` : "Save what you like for later."} />
      {!products.length && <EmptyState icon={Heart} title="Nothing saved yet"><Link href="/shop" className="font-semibold underline">Browse the shop</Link></EmptyState>}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
            <form action={toggleWishlist} className="mt-2"><input type="hidden" name="product_id" value={p.id} /><Button variant="outline" className="w-full">Remove</Button></form>
          </li>
        ))}
      </ul>
    </div>
  );
}
