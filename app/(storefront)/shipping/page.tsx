import type { Metadata } from "next";
import { PAGES } from "@/config/pages";
import { PolicyPage } from "@/features/business/page";

const page = PAGES["shipping"];
export const metadata: Metadata = { title: page.title, description: page.intro, alternates: { canonical: page.path } };

export default function ShippingPage() {
  return <PolicyPage slug="shipping" />;
}
