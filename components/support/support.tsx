import { PAGES } from "@/config/pages";
import { getBusiness, published, readSettings } from "@/features/business/settings";
import { parsePage } from "@/features/business/text";
import { serverClient } from "@/lib/supabase/server";
import { SupportButton } from "./support-button";

export async function Support() {
  const [business, settings, supabase] = await Promise.all([getBusiness(), readSettings(["page.faq"]), serverClient()]);
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  // The newest chat that is not finished; "pending" means staff have answered it.
  const chat = user ? (await supabase!.from("support_tickets").select("id,status").eq("user_id", user.id).in("status", ["open", "pending"]).order("created_at", { ascending: false }).limit(1)).data?.[0] : null;
  const questions = parsePage(published<string>(settings, "page.faq") || PAGES.faq.text)
    .flatMap((s) => (s.heading ? [{ q: s.heading, a: s.blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.items)) }] : []));
  return <SupportButton phone={business.phone} whatsapp={business.whatsapp} questions={questions}
    chatHref={user ? (chat ? `/account/support/${chat.id}` : "/account/support") : null} replied={chat?.status === "pending"} />;
}
