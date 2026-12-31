import type { Metadata } from "next";
import { AuthForm } from "@/features/authentication/auth-form";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (<><h1 className="text-3xl font-bold">Reset your password</h1><AuthForm kind="forgot" /></>);
}
