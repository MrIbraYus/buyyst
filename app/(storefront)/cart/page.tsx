import type { Metadata } from "next";
import { CartView } from "@/features/cart/cart-view";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartPage() {
  return (<><h1 className="text-2xl font-bold">Your cart</h1><CartView /></>);
}
