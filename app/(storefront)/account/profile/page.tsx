import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { EmailForm, ProfileForm } from "@/features/account/forms";
import { getFulfilment } from "@/features/catalogue/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile settings", robots: { index: false } };

export default async function Profile() {
  const { profile } = await requireUser("/account/profile");
  const { pickups } = await getFulfilment();
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold text-heading">Profile settings</h1>
      <Card>
        <ProfileForm pickups={pickups} values={{ full_name: profile.full_name, phone: profile.phone ?? "", whatsapp: profile.whatsapp ?? "",
          alt_phone: profile.alt_phone ?? "", preferred_pickup_id: profile.preferred_pickup_id ?? "" }} />
      </Card>
      <h2 className="mt-8 mb-3 text-lg font-bold">Email address</h2>
      <Card><EmailForm email={profile.email} /></Card>
      <p className="mt-6"><Link href="/forgot-password" className="inline-block py-2 underline">Change your password</Link></p>
    </>
  );
}
