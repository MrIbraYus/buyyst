import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { removeFaq } from "@/features/admin/actions";
import { FaqForm } from "@/features/admin/forms";
import { PageHeader, Pager } from "@/features/admin/list";
import { paginate } from "@/features/admin/queries";
import { requirePermission } from "@/lib/auth";
import { rows } from "@/lib/db";
import type { Faq } from "@/lib/types";

export const metadata: Metadata = { title: "FAQs" };

export default async function Faqs({ searchParams }: PageProps<"/admin/faqs">) {
  const params = await searchParams;
  const { db } = await requirePermission("support.manage", "/admin/faqs");
  const faqs = (await rows<Faq & { updated_at?: string }>(db.collection("faqs"))).sort((a, b) => a.position - b.position);
  const shown = paginate(faqs, params.page);
  const card = "rounded-card border bg-surface";
  return (
    <div className="space-y-3">
      <PageHeader title="FAQs" description="Questions and answers shown on the FAQ page. Hidden ones are drafts." />
      {shown.items.map((f) => (
        <details key={f.id} className={card}>
          <summary className="cursor-pointer p-4"><span className="font-semibold">{f.question}</span>{!f.is_published && " (hidden)"}<span className="block text-sm text-muted-foreground">{f.topic}</span></summary>
          <div className="space-y-3 p-4 pt-0">
            {/* The key resets the form after it saves. */}
            <FaqForm key={f.updated_at} id={f.id} values={{ topic: f.topic, question: f.question, answer: f.answer, position: String(f.position), is_published: f.is_published }} />
            <details>
              <summary className="cursor-pointer py-2 text-sm font-semibold text-destructive">Delete this question</summary>
              <form action={removeFaq.bind(null, f.id)} className="mt-2"><Button type="submit" variant="outline">Yes, delete it for good</Button></form>
            </details>
          </div>
        </details>
      ))}
      <details className={card} open={!faqs.length}>
        <summary className="cursor-pointer p-4 font-semibold">Add a question</summary>
        <div className="p-4 pt-0"><FaqForm key={faqs.length} id={null} values={{ topic: "", question: "", answer: "", position: String(faqs.length), is_published: false }} /></div>
      </details>
      <Pager base="/admin/faqs" params={params} {...shown} />
    </div>
  );
}
