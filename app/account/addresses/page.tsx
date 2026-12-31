import type { Metadata } from "next";
import { ActionForm } from "@/components/ui/action-form";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/data";
import { Field } from "@/components/ui/field";
import { addAddress, changeAddress } from "@/features/account/actions";
import { requireUser } from "@/lib/security/guard";

export const metadata: Metadata = { title: "Addresses", robots: { index: false } };

const FIELDS = [["full_name", "Recipient name"], ["phone", "Phone"], ["region", "Region"], ["city", "City or town"], ["area", "Area"], ["street", "Street address"],
  ["ghana_post_gps", "GhanaPost GPS (optional)"], ["landmark", "Landmark (optional)"], ["instructions", "Delivery instructions (optional)"]];

export default async function AddressesPage() {
  const { supabase, user } = await requireUser("/account/addresses");
  const { data } = await supabase.from("user_addresses").select("*").eq("user_id", user.id).order("created_at");
  return (
    <>
      <PageTitle title="Addresses" />
      <ul className="grid gap-3 sm:grid-cols-2">
        {(data ?? []).map((a) => (
          <li key={a.id} className="grid gap-2 rounded-card border bg-surface p-4 text-sm">
            <p><strong>{a.full_name}</strong> · {a.phone}{a.is_default && <span className="ml-2 rounded-full bg-accent px-2 text-accent-foreground">Default</span>}</p>
            <p>{a.street}, {a.area}, {a.city}, {a.region}</p>
            <form action={changeAddress} className="flex gap-2">
              <input type="hidden" name="id" value={a.id} />
              {!a.is_default && <Button variant="outline" name="intent" value="default">Make default</Button>}
              <Button variant="outline" name="intent" value="delete">Delete</Button>
            </form>
          </li>
        ))}
      </ul>
      <h2 className="text-lg font-bold">Add an address</h2>
      <ActionForm action={addAddress} submit="Add address" className="grid max-w-xl gap-3">
        {FIELDS.map(([name, label]) => <Field key={name} name={name} label={label} required={!label.includes("optional")} />)}
      </ActionForm>
    </>
  );
}
