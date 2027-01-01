import { unreadNotifications } from "@/features/notifications/queries";
import { getSession } from "@/lib/auth";

/** The signed-in person's newest unread notification, asked for while they have the site open. */
export async function GET() {
  const session = await getSession();
  if (!session || session.profile.status !== "active") return new Response(null, { status: 401 });
  const newest = (await unreadNotifications(session.db, session.user.id)).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  return Response.json(newest ? { title: newest.title, created_at: newest.created_at } : null, { headers: { "cache-control": "no-store" } });
}
