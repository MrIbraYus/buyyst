import { EmptyState } from "@/components/storefront/empty-state";
import { PageTitle } from "@/components/ui/data";
import { requirePermission } from "@/lib/security/guard";

export default async function LiveUsersPage() {
  await requirePermission("system.view", "/super-admin/live-users");
  return (<><PageTitle title="Live users" /><EmptyState title="Presence tracking is not built yet">Nobody is being monitored, so no online count is shown.</EmptyState></>);
}
