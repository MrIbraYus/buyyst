"use client";
import { useState, useTransition } from "react";
import { Form } from "@/components/form";
import { Button } from "@/components/ui/button";
import { isOtherArea } from "@/lib/delivery";
import { ENUMS } from "@/lib/types";
import { changeEmail, saveAddress, saveProfile } from "./actions";
import { changeEmailSchema, profileSchema } from "./schemas";

type ProfileValues = { full_name: string; phone: string; whatsapp: string; alt_phone: string; preferred_pickup_id: string };

export function ProfileForm({ values, pickups }: { values: ProfileValues; pickups: { id: string; name: string }[] }) {
  return <Form<ProfileValues> schema={profileSchema} defaults={values} submit="Save details" action={saveProfile}
    fields={[
      { name: "full_name", label: "Full name", autoComplete: "name" },
      { name: "phone", label: "Active phone number", type: "tel", autoComplete: "tel", hint: "We call this number to arrange your orders." },
      { name: "whatsapp", label: "WhatsApp number", type: "tel", optional: true },
      { name: "alt_phone", label: "Alternative phone number", type: "tel", optional: true },
      { name: "preferred_pickup_id", label: "Preferred pickup point", type: "select", optional: true,
        options: [{ value: "", label: "No preference" }, ...pickups.map((p) => ({ value: p.id, label: p.name }))] },
    ]} />;
}

export function EmailForm({ email }: { email: string }) {
  return <Form schema={changeEmailSchema} defaults={{ email, password: "" }} submit="Change email" action={changeEmail}
    fields={[
      { name: "email", label: "New email address", type: "email", autoComplete: "email" },
      { name: "password", label: "Current password", type: "password", autoComplete: "current-password" },
    ]} />;
}

export type AddressValues = { recipient_name: string; region: string; zone_id: string; city: string; street: string; is_default: boolean };

const box = "h-12 w-full rounded-control border border-input bg-surface px-4 text-base font-normal";

/** Region, then area: the area sets the delivery fee, so it is picked from the list and not typed. */
export function AddressForm({ id, values, areas, next }: { id: string | null; values: AddressValues; areas: { id: string; name: string; region: string }[]; next?: string }) {
  const [form, setForm] = useState(values);
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();
  const set = (change: Partial<AddressValues>) => setForm((f) => ({ ...f, ...change }));
  const inRegion = areas.filter((a) => a.region === form.region);
  const area = inRegion.find((a) => a.id === form.zone_id);
  const typed = !!form.region && (!inRegion.length || (!!area && isOtherArea(area.name)));

  return (
    <form method="post" className="grid gap-4" onSubmit={(e) => {
      e.preventDefault();
      setMessage(undefined);
      start(async () => {
        const result = await saveAddress(id, { ...form, zone_id: area?.id ?? "" } as Parameters<typeof saveAddress>[1], next);
        setMessage(result?.message);
      });
    }}>
      <label className="grid gap-1.5 text-sm font-semibold">Recipient name
        <input value={form.recipient_name} onChange={(e) => set({ recipient_name: e.target.value })} required maxLength={120} autoComplete="name" className={box} />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">Region
        <select value={form.region} onChange={(e) => set({ region: e.target.value, zone_id: "", city: "" })} required className={box}>
          <option value="">Choose a region</option>
          {ENUMS.gh_region.map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
      {inRegion.length > 0 && (
        <label className="grid gap-1.5 text-sm font-semibold">Area
          <select value={area?.id ?? ""} onChange={(e) => set({ zone_id: e.target.value, city: "" })} required className={box}>
            <option value="">Choose your area</option>
            {inRegion.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
      )}
      {typed && (
        <label className="grid gap-1.5 text-sm font-semibold">{inRegion.length ? "Name of your area" : "Town or area"}
          <input value={form.city} onChange={(e) => set({ city: e.target.value })} required minLength={2} maxLength={80} className={box} />
        </label>
      )}
      <label className="grid gap-1.5 text-sm font-semibold">House, street or landmark <span className="font-normal text-muted-foreground">(optional)</span>
        <input value={form.street} onChange={(e) => set({ street: e.target.value })} maxLength={200} autoComplete="street-address" className={box} />
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
        <input type="checkbox" checked={form.is_default} onChange={(e) => set({ is_default: e.target.checked })} className="size-5 accent-primary" />Use as my default address
      </label>
      {message && <p role="alert" className="rounded-control bg-destructive/10 p-3 text-sm text-destructive">{message}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Please wait…" : "Save address"}</Button>
    </form>
  );
}
