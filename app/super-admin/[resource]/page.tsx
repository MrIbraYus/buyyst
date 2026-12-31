import { ResourceList } from "@/features/admin/list";

type Props = { params: Promise<{ resource: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ params, searchParams }: Props) {
  const [{ resource }, raw] = await Promise.all([params, searchParams]);
  return <ResourceList area="super-admin" name={resource} raw={raw} />;
}
