import { ResourceEditor } from "@/features/admin/editor";

type Props = { params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ product_id?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const [{ resource, id }, { product_id }] = await Promise.all([params, searchParams]);
  return <ResourceEditor area="super-admin" name={resource} id={id} preset={product_id ? { product_id } : {}} />;
}
