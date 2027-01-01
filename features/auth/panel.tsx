import { Card } from "@/components/ui/card";
import { UserRound } from "lucide-react";
import { PageHeader } from "@/components/storefront/page-header";

export function AuthPanel({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 pt-8">
      <PageHeader icon={UserRound} title={title} text={intro ?? "Your orders and saved addresses, in one place."} />
      <Card>{children}</Card>
    </div>
  );
}
