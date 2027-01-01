import type { Metadata } from "next";
import { ContactButtons } from "@/components/storefront/contact-buttons";
import { EmptyState } from "@/components/storefront/empty-state";
import { listFaqs } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Frequently Asked Questions" };

export default async function Faq() {
  const faqs = await listFaqs();
  const topics = [...new Set(faqs.map((f) => f.topic))];
  return (
    <div className="mx-auto max-w-2xl px-4 pt-8">
      <h1 className="mb-6 text-3xl font-bold text-heading">Frequently asked questions</h1>
      {faqs.length === 0 && <EmptyState title="No questions published yet">Ask us directly instead.</EmptyState>}
      {topics.map((topic) => (
        <section key={topic} className="mt-6">
          <h2 className="mb-2 text-lg font-bold">{topic}</h2>
          {faqs.filter((f) => f.topic === topic).map((f) => (
            <details key={f.id} className="mb-2 rounded-control border bg-surface">
              <summary className="cursor-pointer p-4 font-semibold">{f.question}</summary>
              <p className="whitespace-pre-line px-4 pb-4 text-muted-foreground">{f.answer}</p>
            </details>
          ))}
        </section>
      ))}
      <div className="mt-10"><ContactButtons /></div>
    </div>
  );
}
