import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { ProfileForm } from "@/features/account/forms";
import { listAddresses } from "@/features/account/queries";
import { getFulfilment } from "@/features/catalogue/queries";
import { CheckoutForm } from "@/features/checkout/form";
import { paymentsOpen } from "@/features/checkout/payments";
import { requireUser } from "@/lib/auth";
import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function Checkout() {
  const { db, user, profile } = await requireUser("/checkout");
  const [{ zones, pickups, rates }, addresses] = await Promise.all([
    getFulfilment(),
    listAddresses(db, user.id),
  ]);
  const ready = Boolean(profile.phone && profile.full_name.trim().length > 1);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6">
      <PageHeader icon={ShieldCheck} title="Checkout" text="Payment is handled securely by Paystack." className="mb-0" />
      <details open={!ready} className="mt-5 rounded-card border bg-surface">
        <summary className="cursor-pointer p-4">
          <span className="font-bold">Contact details</span>
          <span className="block text-sm text-muted-foreground">{ready ? `${profile.full_name} · ${profile.phone} · tap to change` : "Add your name and phone number"}</span>
        </summary>
        <Card className="border-0 pt-0">
          <ProfileForm pickups={pickups} values={{ full_name: profile.full_name, phone: profile.phone ?? "", whatsapp: profile.whatsapp ?? "",
            alt_phone: profile.alt_phone ?? "", preferred_pickup_id: profile.preferred_pickup_id ?? "" }} />
        </Card>
      </details>
      <CheckoutForm addresses={addresses} zones={zones} rates={rates} pickups={pickups} preferredPickup={profile.preferred_pickup_id} ready={ready} open={await paymentsOpen()} />
    </div>
  );
}
