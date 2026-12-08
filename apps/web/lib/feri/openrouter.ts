import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { modelConfigs } from "@/lib/db/schema";
import { listModelConfigs } from "@/lib/db/modelConfigs";
import { readFeriSettings, writeFeriSettings } from "@/lib/feri/settings";

export const OPENROUTER_URL = "https://openrouter.ai/api/v1";

/** The OpenRouter key: the saved one, else the key of an existing OpenRouter model. */
export async function openRouterKey(): Promise<string | null> {
  const saved = readFeriSettings().openrouter?.key;
  if (saved) return saved;
  const rows = await listModelConfigs();
  return rows.find((row) => row.providerId === "openrouter" && row.apiKey)?.apiKey ?? null;
}

export function saveOpenRouterKey(key: string): void {
  writeFeriSettings((current) => ({ ...current, openrouter: { ...current.openrouter, key } }));
  db.update(modelConfigs)
    .set({ apiKey: key, updatedAt: new Date() })
    .where(eq(modelConfigs.providerId, "openrouter"))
    .run();
}

export function maskKey(key: string): string {
  return `${key.slice(0, 9)}${"•".repeat(16)}${key.slice(-4)}`;
}
