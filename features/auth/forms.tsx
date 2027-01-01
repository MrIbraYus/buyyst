"use client";
import { Form } from "@/components/form";
import { login, register, requestReset } from "./actions";
import { emailSchema, loginSchema, registerSchema } from "./schemas";

const email = { name: "email", label: "Email address", type: "email", autoComplete: "email" } as const;

export function LoginForm({ next }: { next: string }) {
  return <Form schema={loginSchema} defaults={{ email: "", password: "" }} submit="Sign in" action={(v) => login(v, next)}
    fields={[email, { name: "password", label: "Password", type: "password", autoComplete: "current-password" }]} />;
}

export function RegisterForm({ next }: { next: string }) {
  return <Form schema={registerSchema} defaults={{ full_name: "", phone: "", email: "", password: "", confirm_password: "" }} submit="Create account" action={(v) => register(v, next)}
    fields={[
      { name: "full_name", label: "Full name", autoComplete: "name" },
      { name: "phone", label: "Active phone number", type: "tel", autoComplete: "tel", hint: "We call this number to arrange your orders." },
      email,
      { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 8 characters.", strength: true },
      { name: "confirm_password", label: "Confirm password", type: "password", autoComplete: "new-password" },
    ]} />;
}

export function ForgotForm() {
  return <Form schema={emailSchema} defaults={{ email: "" }} submit="Send reset link" action={requestReset} fields={[email]} />;
}
