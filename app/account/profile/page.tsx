import type { Metadata } from "next";
import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { Field } from "@/components/ui/field";
import { saveProfile } from "@/features/account/actions";
import { requireUser } from "@/lib/security/guard";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default async function ProfilePage() {
  const { supabase, user } = await requireUser("/account/profile");
  const { data } = await supabase.from("profiles").select("full_name,phone,alt_phone").eq("id", user.id).maybeSingle();
  return (
    <>
      <PageTitle title="Profile" />
      <ActionForm action={saveProfile} submit="Save profile" className="grid max-w-md gap-3">
        <Field label="Full name" name="full_name" defaultValue={data?.full_name ?? ""} autoComplete="name" required />
        <Field label="Active phone number" name="phone" type="tel" defaultValue={data?.phone ?? ""} required />
        <Field label="Alternative phone (optional)" name="alt_phone" type="tel" defaultValue={data?.alt_phone ?? ""} />
      </ActionForm>
      <p className="text-sm text-muted-foreground">Email: {user.email}</p>
    </>
  );
}
