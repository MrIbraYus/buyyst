import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { EmailForm, ProfileForm } from "@/features/account/forms";
import { getFulfilment } from "@/features/catalogue/queries";
import { requireUser } from "@/lib/auth";
import { KeyRound, Mail, UserRound } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export const metadata: Metadata = { title: "Profile settings", robots: { index: false } };

export default async function Profile() {
  const { profile } = await requireUser("/account/profile");
  const { pickups } = await getFulfilment();
  return (
    <>
      <PageHeader icon={UserRound} title="Profile settings" text="So we know who to call about an order." />
      <Card>
        <ProfileForm pickups={pickups} values={{ full_name: profile.full_name, phone: profile.phone ?? "", whatsapp: profile.whatsapp ?? "",
          alt_phone: profile.alt_phone ?? "", preferred_pickup_id: profile.preferred_pickup_id ?? "" }} />
      </Card>
      <h2 className="mt-8 mb-3 flex items-center gap-2 text-lg font-bold"><Mail aria-hidden className="size-5 text-heading" />Email address</h2>
      <Card><EmailForm email={profile.email} /></Card>
      <p className="mt-6"><Link href="/forgot-password" className="inline-flex items-center gap-2 py-2 underline"><KeyRound aria-hidden className="size-5" />Change your password</Link></p>
    </>
  );
}
