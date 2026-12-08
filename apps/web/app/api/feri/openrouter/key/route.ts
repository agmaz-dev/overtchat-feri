import { requireFeriAdmin } from "@/lib/feri/auth";
import { maskKey, openRouterKey, saveOpenRouterKey } from "@/lib/feri/openrouter";

export async function GET(req: Request) {
  const guard = await requireFeriAdmin(req);
  if ("error" in guard) return guard.error;
  const key = await openRouterKey();
  return Response.json({ hasKey: !!key, masked: key ? maskKey(key) : null });
}

export async function POST(req: Request) {
  const guard = await requireFeriAdmin(req);
  if ("error" in guard) return guard.error;
  const { key } = (await req.json().catch(() => ({}))) as { key?: unknown };
  if (typeof key !== "string" || !/^sk-or-[\w-]{10,}$/.test(key.trim())) {
    return Response.json({ error: "invalid key" }, { status: 400 });
  }
  saveOpenRouterKey(key.trim());
  return Response.json({ hasKey: true, masked: maskKey(key.trim()) });
}
