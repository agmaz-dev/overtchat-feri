import { requireFeriAdmin } from "@/lib/feri/auth";
import { huggingFaceToken } from "@/lib/feri/huggingface";

/** OvertChat Feri: Hugging Face model search, signed in with the connector token
 *  so models that need an account show up too. */
export async function GET(req: Request) {
  const guard = await requireFeriAdmin(req);
  if ("error" in guard) return guard.error;
  const token = await huggingFaceToken();
  const search = new URL(req.url).search;
  try {
    const response = await fetch(`https://huggingface.co/api/models${search}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(15_000),
    });
    return new Response(await response.arrayBuffer(), {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return Response.json({ error: "offline" }, { status: 503 });
  }
}
