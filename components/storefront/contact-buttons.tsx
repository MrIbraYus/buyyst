import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBusiness } from "@/features/catalogue/queries";
import { phoneLabel, whatsappLink } from "@/lib/format";

export async function ContactButtons() {
  const contact = await getBusiness();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
      <Button asChild size="lg"><a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp us</a></Button>
      <Button asChild size="lg" variant="outline"><a href={`tel:${contact.phone}`}><Phone /> {phoneLabel(contact.phone)}</a></Button>
    </div>
  );
}
