import type { Metadata } from "next";
import { EmptyState } from "@/components/storefront/empty-state";
import { HelpPanel, PageHero, RelatedPages } from "@/components/storefront/info";
import { listFaqs } from "@/features/catalogue/queries";
import { FaqList } from "@/features/content/faq-list";

export const metadata: Metadata = { title: "Frequently Asked Questions", description: "Answers about ordering, payments, pre-orders, delivery and pickup at Buyyst." };

export default async function Faq() {
  const faqs = await listFaqs();
  return (
    <div className="mx-auto max-w-4xl px-4 pt-4">
      <PageHero label="Help centre" title="Questions, answered" intro="Ordering, paying, pre-orders, delivery and pickup." />
      {faqs.length === 0 ? <div className="mt-6"><EmptyState title="No questions published yet">Ask us directly instead.</EmptyState></div> : <FaqList faqs={faqs} />}
      <HelpPanel />
      <RelatedPages title="Our policies" slugs={["returns", "preorder-policy", "delivery"]} />
    </div>
  );
}
