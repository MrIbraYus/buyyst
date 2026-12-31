import type { Metadata } from "next";
import { WishlistView } from "@/features/cart/wishlist-view";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (<><h1 className="text-2xl font-bold">Wishlist</h1><WishlistView /></>);
}
