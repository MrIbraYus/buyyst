import { HomepageSections } from "@/components/storefront/sections";
import { listHomepageSections } from "@/features/catalogue/queries";

export default async function HomePage() {
  return (
    <>
      <h1 className="sr-only">Buyyst online shop</h1>
      <HomepageSections sections={await listHomepageSections()} />
    </>
  );
}
