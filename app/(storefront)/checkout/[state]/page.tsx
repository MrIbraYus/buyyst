import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCart } from "@/features/cart/clear-cart";
import { EmptyState } from "@/components/storefront/empty-state";
import { requireUser } from "@/lib/security/guard";
import { formatMoney } from "@/lib/utilities/money";

export const metadata: Metadata = { title: "Payment status", robots: { index: false } };

/** /checkout/success, /pending and /failed all show what the database says, never what the URL claims. */
export default async function PaymentStatusPage({ params, searchParams }: { params: Promise<{ state: string }>; searchParams: Promise<{ reference?: string }> }) {
  const { state } = await params;
  if (!["success", "pending", "failed"].includes(state)) notFound();
  const reference = String((await searchParams).reference ?? "").slice(0, 100);
  const { supabase, user } = await requireUser(`/checkout/${state}?reference=${encodeURIComponent(reference)}`);
  const { data: order } = await supabase.from("orders").select("id,reference,total_minor,payments(status)").eq("reference", reference).eq("user_id", user.id).maybeSingle();
  if (!order) return <EmptyState as="h1" title="No order found"><Link href="/account/orders" className="underline">See your orders</Link></EmptyState>;
  const statuses = (order.payments as { status: string }[]).map((p) => p.status);
  const title = statuses.includes("succeeded") ? "Payment confirmed" : statuses.some((s) => s === "pending" || s === "initialised") ? "Payment not yet confirmed" : "Payment not completed";
  return (
    <EmptyState as="h1" title={title}>
      <p>Order {order.reference} · {formatMoney(order.total_minor)}</p>
      <Link href={`/account/orders/${order.id}`} className="underline">Track this order</Link>
      {statuses.includes("succeeded") && <ClearCart />}
      {title === "Payment not yet confirmed" && <a href={`/checkout/callback?reference=${encodeURIComponent(order.reference)}`} className="underline">Check again</a>}
    </EmptyState>
  );
}
