import type { Metadata } from "next";
import { PICKUP_FIELDS, type Pickup } from "@/components/storefront/pickup-card";
import { CheckoutView } from "@/features/cart/checkout-view";
import { paymentsOpen } from "@/features/checkout/payments";
import { requireUser } from "@/lib/security/guard";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const { supabase, user } = await requireUser("/checkout");
  const [profile, addresses, zones, pickups] = await Promise.all([
    supabase.from("profiles").select("full_name,phone,alt_phone").eq("id", user.id).maybeSingle(),
    supabase.from("user_addresses").select("id,full_name,phone,street,area,city,region,is_default,ghana_post_gps,landmark,instructions").eq("user_id", user.id),
    supabase.from("delivery_zones").select("id,region,name,fee_minor,free_over_minor").eq("is_active", true).order("name"),
    supabase.from("pickup_locations").select(PICKUP_FIELDS).eq("is_active", true).order("name"),
  ]);
  return (
    <>
      <h1 className="text-2xl font-bold">Checkout</h1>
      <CheckoutView email={user.email ?? ""} paymentsOpen={paymentsOpen()}
        details={{ full_name: profile.data?.full_name ?? "", phone: profile.data?.phone ?? "", alt_phone: profile.data?.alt_phone ?? "" }} addresses={addresses.data ?? []} zones={zones.data ?? []} pickups={(pickups.data ?? []) as unknown as Pickup[]} />
    </>
  );
}
