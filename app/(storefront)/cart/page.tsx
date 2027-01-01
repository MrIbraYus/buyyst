import type { Metadata } from "next";
import { CartView } from "@/features/cart/view";
import { ShoppingBag } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function Cart() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6">
      <PageHeader icon={ShoppingBag} title="Your cart" text="Check your items, then check out." />
      <CartView />
    </div>
  );
}
