"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { forgotPassword, login, register, resetPassword } from "./actions";
import type { FormState } from "./schemas";

type FieldSpec = { name: string; label: string; type: string; autoComplete: string };
const email: FieldSpec = { name: "email", label: "Email", type: "email", autoComplete: "email" };
const newPassword: FieldSpec = { name: "password", label: "Password", type: "password", autoComplete: "new-password" };

const FORMS = {
  login: { action: login, submit: "Sign in", fields: [email, { ...newPassword, autoComplete: "current-password" }] },
  register: {
    action: register, submit: "Create account",
    fields: [
      { name: "fullName", label: "Full name", type: "text", autoComplete: "name" },
      { name: "phone", label: "Active phone number", type: "tel", autoComplete: "tel" },
      email, newPassword,
    ],
  },
  forgot: { action: forgotPassword, submit: "Send reset link", fields: [email] },
  reset: { action: resetPassword, submit: "Save new password", fields: [{ ...newPassword, label: "New password" }, { ...newPassword, name: "confirm", label: "Confirm new password" }] },
};

export function AuthForm({ kind, next }: { kind: keyof typeof FORMS; next?: string }) {
  const { action, submit, fields } = FORMS[kind];
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  return (
    <form action={formAction} className="grid gap-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((f) => (
        <Field key={f.name} {...f} defaultValue={state.values?.[f.name]} error={state.errors?.[f.name]} required />
      ))}
      {state.message && (
        <p role={state.ok ? "status" : "alert"} className="rounded-control border bg-muted p-3 text-sm">{state.message}</p>
      )}
      <Button type="submit" disabled={pending}>{pending ? "Please wait…" : submit}</Button>
    </form>
  );
}
