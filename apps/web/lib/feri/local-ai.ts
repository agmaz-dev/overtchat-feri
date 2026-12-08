import "server-only";
import { readFeriSettings } from "@/lib/feri/settings";

/** Where the Mac's local AI service is reachable from this server. */
export function localAiConnection(): { url: string; token: string } {
  const stored = readFeriSettings().localAi ?? {};
  return {
    url: (process.env.FERI_LOCAL_AI_URL ?? stored.url ?? "http://host.docker.internal:5095").replace(/\/$/, ""),
    token: process.env.FERI_LOCAL_AI_TOKEN ?? stored.token ?? "",
  };
}

export async function localAiFetch(pathname: string, init: RequestInit = {}): Promise<Response> {
  const { url, token } = localAiConnection();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(`${url}${pathname}`, { ...init, headers, cache: "no-store" });
}

/** Local model configs point at the Mac service; their model id is the folder path. */
export function isLocalAiModel(baseUrl: string): boolean {
  return /:5095\/v1\/?$/.test(baseUrl);
}
