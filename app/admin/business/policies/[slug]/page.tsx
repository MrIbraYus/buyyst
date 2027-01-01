import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { restorePolicy } from "@/features/business/actions";
import { PolicyForm } from "@/features/business/forms";
import { PageHeader } from "@/features/admin/list";
import { INFO_PAGES } from "@/features/content/pages";
import { toText, type PolicyText } from "@/features/content/text";
import { requirePermission } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit page" };

export default async function Policy({ params }: PageProps<"/admin/business/policies/[slug]">) {
  const { slug } = await params;
  const { db } = await requirePermission("business.manage", "/admin/business");
  if (!Object.hasOwn(INFO_PAGES, slug)) notFound();
  const saved = (await db.collection("policies").doc(slug).get()).data() as (PolicyText & { updated_at: string }) | undefined;
  const values = saved ? { intro: saved.intro, facts: saved.facts, steps: saved.steps, body: saved.body } : toText(INFO_PAGES[slug]);
  return (
    <div className="space-y-4">
      <PageHeader title={INFO_PAGES[slug].title} description="Saved wording goes live straight away." back={{ href: "/admin/business", label: "Business settings" }}>
        <Button asChild variant="outline"><Link href={`/info/${slug}`}>View page</Link></Button>
      </PageHeader>
      <div className="rounded-card border bg-surface p-4"><PolicyForm key={saved?.updated_at ?? "original"} slug={slug} values={values} /></div>
      {saved && (
        <details>
          <summary className="cursor-pointer py-2 text-sm font-semibold text-destructive">Restore the original wording</summary>
          <form action={restorePolicy.bind(null, slug)} className="mt-2"><Button type="submit" variant="outline">Yes, discard my changes</Button></form>
        </details>
      )}
    </div>
  );
}
