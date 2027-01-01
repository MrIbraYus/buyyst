// The shape of every document. Money is whole pesewas; dates are ISO strings.
import type { DeliveryQuote, DeliveryType } from "./delivery";
import type { Role } from "./roles";

export const ENUMS = {
  gh_region: ["Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern", "Greater Accra", "North East", "Northern", "Oti", "Savannah", "Upper East", "Upper West", "Volta", "Western", "Western North"],
  availability: ["available", "preorder", "out_of_stock"],
  product_status: ["draft", "published", "archived"],
  // In the order an item moves through them: an order is as far along as its least advanced item.
  fulfilment_status: ["order_received", "processing", "awaiting_availability", "product_available", "ready_for_pickup", "ready_for_delivery", "out_for_delivery", "completed", "cancelled"],
  payment_status: ["pending", "paid", "failed", "refunded", "partially_refunded"],
  fulfilment_method: ["delivery", "pickup"],
} as const;

type Of<K extends keyof typeof ENUMS> = (typeof ENUMS)[K][number];
export type Availability = Of<"availability">;
export type ProductStatus = Of<"product_status">;
export type FulfilmentStatus = Of<"fulfilment_status">;
export type PaymentStatus = Of<"payment_status">;
export type FulfilmentMethod = Of<"fulfilment_method">;
export type Region = Of<"gh_region">;

export type Profile = {
  id: string; email: string; full_name: string; phone: string | null; whatsapp: string | null; alt_phone: string | null;
  preferred_pickup_id: string | null; role: Role; status: "active" | "suspended"; created_at: string;
  /** The newest notification, copied here when it is made. */
  latest_note?: { title: string; created_at: string };
};
export type Address = {
  id: string; user_id: string; recipient_name: string; region: Region; city: string; street: string;
  ghana_post_gps: string | null; landmark: string | null; instructions: string | null; is_default: boolean; created_at: string;
  /** The delivery area picked for this address. `city` holds its name, or what the customer typed for "Other area". */
  zone_id?: string | null;
};
export type Category = { id: string; name: string; slug: string; icon_url: string | null; image_url: string | null; position: number; is_active: boolean; archived_at: string | null };
export type ProductImage = { id: string; url: string; public_id: string; alt: string; position: number };
export type Variant = {
  id: string; sku: string; options: Record<string, string>; price_minor: number | null; sale_price_minor: number | null;
  stock_on_hand: number; stock_reserved: number; low_stock_at: number; is_active: boolean; position: number;
};
export type Product = {
  id: string; category_id: string | null; name: string; slug: string; short_description: string; description: string;
  price_minor: number; sale_price_minor: number | null; availability: Availability; ready_from: string | null; ready_to: string | null;
  /** Missing means the standard area rate. The minimum is only for "custom". */
  delivery_type?: DeliveryType; delivery_min_minor?: number | null;
  is_featured: boolean; status: ProductStatus; product_images: ProductImage[]; product_variants: Variant[]; created_at: string; updated_at: string;
};
export type Banner = {
  id: string; title: string; desktop_image_url: string; mobile_image_url: string; link_url: string | null;
  position: number; is_active: boolean; starts_at: string | null; ends_at: string | null;
  desktop_public_id: string; mobile_public_id: string;
};
export type Pickup = { id: string; name: string; address: string; opening_hours: string; contact_phone: string; instructions: string; is_active: boolean };
export type Zone = { id: string; name: string; region: Region; fee_minor: number | null; free_zone?: string | null; estimated_period: string | null; is_active: boolean };
export type Faq = { id: string; topic: string; question: string; answer: string; position: number; is_published: boolean };

export type OrderItem = {
  id: string; variant_id: string; product_id: string; product_name: string; variant_options: Record<string, string>; sku: string; image_url: string | null;
  unit_price_minor: number; quantity: number; is_preorder: boolean; ready_from: string | null; ready_to: string | null;
  fulfilment_status: FulfilmentStatus; allocated_quantity: number;
};
export type HistoryEntry = { id: number; order_item_id: string | null; status: FulfilmentStatus; customer_message: string | null; actor_id: string | null; created_at: string };
export type Payment = { reference: string; amount_minor: number; currency: string; status: PaymentStatus; channel: string | null; verified_at: string | null; created_at: string };
export type Order = {
  id: string; reference: string; user_id: string; contact_name: string; contact_email: string; contact_phone: string;
  contact_whatsapp: string | null; contact_alt_phone: string | null; method: FulfilmentMethod;
  delivery_address: Record<string, string | null> | null; pickup_location: Record<string, string | null> | null;
  subtotal_minor: number; delivery_fee_minor: number | null; total_minor: number;
  /** How the fee was worked out, kept as it was when the order was placed. */
  delivery_quote?: DeliveryQuote & { zone_id: string | null; lines: { product_id: string; type: DeliveryType; minimum: number | null }[] };
  /** A fee agreed after ordering and paid outside this order's payment. */
  agreed_fee_minor?: number | null;
  /** Money sent back through Paystack, as recorded by staff. */
  refunded_minor?: number;
  payment_status: PaymentStatus; fulfilment_status: FulfilmentStatus;
  order_items: OrderItem[]; order_status_history: HistoryEntry[]; order_notes: { id: string; body: string; author_id: string | null; created_at: string }[]; payments: Payment[];
  /** Stock held for this unpaid order, and until when. */
  holds: { variant_id: string; quantity: number }[]; hold_until: string | null;
  created_at: string; updated_at: string;
};
export type Notification = {
  id: string; user_id: string; type: string; title: string; body: string; href: string;
  read_at: string | null; created_at: string;
};
export type Movement = { id: string; product_id: string; variant_id: string; label: string; delta: number; reason: string; reference: string | null; actor_id: string | null; created_at: string };
/** What the last spreadsheet import did or would do. Holds no supplier details. */
export type ImportReport = {
  id: string; file: string; applied: boolean; created_at: string; counts: Record<string, number>; checks: string[];
  issues: { code: string; name: string; problem: string }[];
};
