import type { Metadata } from "next";
import { ForgotForm } from "@/features/auth/forms";
import { AuthPanel } from "@/features/auth/panel";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function ForgotPassword() {
  return <AuthPanel title="Reset your password" intro="Enter your email address and we will send you a link."><ForgotForm /></AuthPanel>;
}
