import { getSession } from "@/lib/auth";

/** The signed-in person's newest notification, asked for while they have the site open. It is on their account, already read. */
export async function GET() {
  const session = await getSession();
  if (!session || session.profile.status !== "active") return new Response(null, { status: 401 });
  return Response.json(session.profile.latest_note ?? null, { headers: { "cache-control": "no-store" } });
}
