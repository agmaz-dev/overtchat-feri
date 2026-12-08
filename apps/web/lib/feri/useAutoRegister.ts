"use client";

import { useEffect, useRef } from "react";
import { registerLocalModel, useLocalAiRefresh, useRegisteredModels } from "@/lib/feri/client";

/** Local and adapted models appear under Models and in chat without a click. */
export function useAutoRegister(models: { path: string; name: string; capabilities?: string }[]) {
  const registered = useRegisteredModels();
  const refresh = useLocalAiRefresh();
  const pending = useRef(new Set<string>());
  useEffect(() => {
    if (!registered.data) return;
    const known = new Set(registered.data.map((r) => r.path));
    const missing = models.filter((m) => !known.has(m.path) && !pending.current.has(m.path));
    if (!missing.length) return;
    for (const m of missing) pending.current.add(m.path);
    void Promise.allSettled(
      missing.map((m) =>
        registerLocalModel({
          path: m.path,
          label: m.name,
          vision: (m.capabilities ?? "").includes("v"),
          thinking: (m.capabilities ?? "").includes("d"),
        }),
      ),
    ).then(() => refresh("registered"));
  }, [models, registered.data, refresh]);
}
