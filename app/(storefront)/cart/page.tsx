import type { Metadata } from "next";
import { CartView } from "@/features/cart/view";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function Cart() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6">
      <h1 className="mb-5 text-2xl font-bold text-heading">Your cart</h1>
      <CartView />
    </div>
  );
}
