import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { requestDeletion } from "@/features/account/actions";
import { requireUser } from "@/lib/security/guard";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default async function SettingsPage() {
  await requireUser("/account/settings");
  return (
    <>
      <PageTitle title="Settings" />
      <div className="flex items-center gap-3"><ThemeToggle /><span>Light, dark or follow your device</span></div>
      <p><Link href="/reset-password" className="font-semibold underline">Change password</Link></p>
      <p className="text-sm text-muted-foreground">Prices are in Ghana cedis. Sound, push and email preferences will appear when those features exist.</p>
      <h2 className="text-lg font-bold">Delete your account</h2>
      <ActionForm action={requestDeletion} submit="Request deletion">
        <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" />I want my account and personal details removed.</label>
      </ActionForm>
    </>
  );
}
