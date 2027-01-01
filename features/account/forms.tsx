"use client";
import { Form } from "@/components/form";
import { ENUMS } from "@/lib/types";
import { changeEmail, saveAddress, saveProfile } from "./actions";
import { addressSchema, changeEmailSchema, profileSchema } from "./schemas";

type ProfileValues = { full_name: string; phone: string; whatsapp: string; alt_phone: string; preferred_pickup_id: string };

export function ProfileForm({ values, pickups }: { values: ProfileValues; pickups: { id: string; name: string }[] }) {
  return <Form<ProfileValues> schema={profileSchema} defaults={values} submit="Save details" action={saveProfile}
    fields={[
      { name: "full_name", label: "Full name", autoComplete: "name" },
      { name: "phone", label: "Active phone number", type: "tel", autoComplete: "tel", hint: "We call this number to arrange your orders." },
      { name: "whatsapp", label: "WhatsApp number", type: "tel", optional: true },
      { name: "alt_phone", label: "Alternative phone number", type: "tel", optional: true },
      { name: "preferred_pickup_id", label: "Preferred pickup point", type: "select", optional: true,
        hint: pickups.length ? undefined : "No pickup points are listed yet.",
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

export type AddressValues = { recipient_name: string; region: string; city: string; street: string; ghana_post_gps: string; landmark: string; instructions: string; is_default: boolean };

export function AddressForm({ id, values, next }: { id: string | null; values: AddressValues; next?: string }) {
  return <Form<AddressValues> schema={addressSchema} defaults={values} submit="Save address" action={(v) => saveAddress(id, v as never, next)}
    fields={[
      { name: "recipient_name", label: "Recipient name", autoComplete: "name" },
      { name: "region", label: "Region", type: "select", options: [{ value: "", label: "Choose a region" }, ...ENUMS.gh_region.map((r) => ({ value: r, label: r }))] },
      { name: "city", label: "City or town", autoComplete: "address-level2" },
      { name: "street", label: "Street or delivery address", autoComplete: "street-address" },
      { name: "ghana_post_gps", label: "GhanaPost GPS address", optional: true },
      { name: "landmark", label: "Nearby landmark", optional: true },
      { name: "instructions", label: "Delivery instructions", type: "textarea", optional: true },
      { name: "is_default", label: "Use as my default address", type: "checkbox" },
    ]} />;
}
