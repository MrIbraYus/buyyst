import { listProducts } from "@/features/catalogue/queries";
import { shopParams } from "@/features/catalogue/params";

/** Product names for the search box. Public data only. */
export async function GET(request: Request) {
  const { q } = shopParams.parse(Object.fromEntries(new URL(request.url).searchParams));
  if (!q || q.length < 2) return Response.json([]);
  const { products } = await listProducts({ q, sort: "name" }, 6);
  return Response.json(products.map(({ name, slug }) => ({ name, slug })), { headers: { "Cache-Control": "public, max-age=30" } });
}
