import "server-only";
import { auth } from "@/lib/auth/server";

/** The signed-in administrator, or the response to send instead. */
export async function requireFeriAdmin(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return { error: new Response("Unauthorized", { status: 401 }) } as const;
  if (session.user.role !== "admin") return { error: new Response("Forbidden", { status: 403 }) } as const;
  return { session } as const;
}
