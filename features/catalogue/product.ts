/** Price and stock rules, shared by product cards and the product page. */
type Priced = { price_minor: number; sale_price_minor: number | null };
type Variant = { price_minor: number | null; sale_price_minor: number | null; stock_available: number | null; is_active: boolean };

export function priceOf(product: Priced, variant?: Pick<Variant, "price_minor" | "sale_price_minor"> | null) {
  const own = variant?.price_minor != null;
  const regular = own ? variant.price_minor! : product.price_minor;
  const sale = own ? variant.sale_price_minor : product.sale_price_minor;
  return { now: sale ?? regular, was: sale != null ? regular : null };
}

export type Availability = "available" | "preorder" | "out_of_stock";

export function availabilityOf(product: { availability: Availability }, variants: Variant[]): Availability {
  const active = variants.filter((v) => v.is_active);
  if (!active.length || product.availability === "out_of_stock") return "out_of_stock";
  if (product.availability === "available" && !active.some((v) => (v.stock_available ?? 0) > 0)) return "out_of_stock";
  return product.availability;
}

export const AVAILABILITY_LABEL: Record<Availability, string> = { available: "Available now", preorder: "Pre-order", out_of_stock: "Out of stock" };
