import type { Metadata } from "next";
import { AuthForm } from "@/features/authentication/auth-form";

export const metadata: Metadata = { title: "New password" };

export default function ResetPasswordPage() {
  return (<><h1 className="text-3xl font-bold">Choose a new password</h1><AuthForm kind="reset" /></>);
}
