import { notFound } from "next/navigation";
import { filterOrders, filterProducts, free, listAllCategories, listAllOrders, listAllProducts } from "@/features/admin/queries";
import { FULFILMENT_LABEL, paymentLabel } from "@/features/orders/status";
import { requirePermission } from "@/lib/auth";
import { csv } from "@/lib/csv";

const money = (minor: number | null | undefined) => (minor == null ? "" : (minor / 100).toFixed(2));

export async function GET(request: Request, { params }: RouteContext<"/admin/export/[resource]">) {
  const { resource } = await params;
  const filters = Object.fromEntries(new URL(request.url).searchParams);
  let body: string;
  if (resource === "orders") {
    const { db } = await requirePermission("orders.manage", "/admin/orders");
    body = csv(
      ["Order", "Date", "Customer", "Email", "Phone", "WhatsApp", "Method", "Items", "Delivery in total (GHS)", "Delivery agreed separately (GHS)", "Total (GHS)", "Refunded (GHS)", "Payment", "Fulfilment", "Payment reference"],
      filterOrders(await listAllOrders(db), filters).map((o) => [o.reference, o.created_at, o.contact_name, o.contact_email, o.contact_phone, o.contact_whatsapp, o.method,
        o.order_items.map((i) => `${i.quantity} x ${i.product_name} (${i.sku})`).join("; "), money(o.delivery_fee_minor), money(o.agreed_fee_minor), money(o.total_minor), money(o.refunded_minor), paymentLabel(o),
        FULFILMENT_LABEL[o.fulfilment_status], o.payments.find((p) => p.verified_at)?.reference ?? ""]),
    );
  } else if (resource === "products") {
    const { db } = await requirePermission("catalogue.manage", "/admin/products");
    const categories = new Map((await listAllCategories(db)).map((c) => [c.id, c.name]));
    body = csv(
      ["Product", "Stock code", "Options", "Category", "Visibility", "Availability", "Price (GHS)", "Sale price (GHS)", "In stock", "Reserved", "Free"],
      filterProducts(await listAllProducts(db), filters).flatMap((p) => p.product_variants.map((v) => [p.name, v.sku, Object.entries(v.options).map(([k, x]) => `${k}: ${x}`).join(", "),
        categories.get(p.category_id ?? "") ?? "", p.status, p.availability, money(v.price_minor ?? p.price_minor), money(v.price_minor != null ? v.sale_price_minor : p.sale_price_minor),
        v.stock_on_hand, v.stock_reserved, free(v)])),
    );
  } else notFound();
  // The byte-order mark makes Excel read accented names correctly.
  return new Response(`﻿${body}`, { headers: {
    "content-type": "text/csv; charset=utf-8", "cache-control": "no-store",
    "content-disposition": `attachment; filename="buyyst-${resource}-${new Date().toISOString().slice(0, 10)}.csv"`,
  } });
}
