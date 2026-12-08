import { requireFeriAdmin } from "@/lib/feri/auth";
import { localAiFetch } from "@/lib/feri/local-ai";
import { huggingFaceToken } from "@/lib/feri/huggingface";

type Params = { params: Promise<{ path: string[] }> };

async function forward(req: Request, { params }: Params, method: "GET" | "POST") {
  const guard = await requireFeriAdmin(req);
  if ("error" in guard) return guard.error;
  const { path } = await params;
  const target = `/api/${path.map(encodeURIComponent).join("/")}${new URL(req.url).search}`;
  try {
    let body: ArrayBuffer | string | undefined = method === "POST" ? await req.arrayBuffer() : undefined;
    // Downloads sign in to Hugging Face with the connector token.
    if (body && target === "/api/download") {
      const token = await huggingFaceToken();
      if (token) body = JSON.stringify({ ...JSON.parse(new TextDecoder().decode(body)), hfToken: token });
    }
    const response = await localAiFetch(target, {
      method,
      body,
      headers: { "Content-Type": req.headers.get("content-type") ?? "application/json" },
    });
    return new Response(await response.arrayBuffer(), {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return Response.json({ error: "offline" }, { status: 503 });
  }
}

export function GET(req: Request, ctx: Params) {
  return forward(req, ctx, "GET");
}

export function POST(req: Request, ctx: Params) {
  return forward(req, ctx, "POST");
}
