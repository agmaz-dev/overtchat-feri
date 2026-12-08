"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Check, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { SettingsRow } from "@/components/settings/SettingsRows";
import { apiUrl } from "@/lib/api-url";
import { adminModelConfigsQuery, useAdminModelConfigs } from "@/lib/queries/modelConfigs";
import { type ModelRow, ModelTable } from "./parts";
import { SectionTitle } from "./LocalModelsPanel";

interface OrModel {
  id: string;
  name?: string;
  description?: string;
  context_length?: number;
  architecture?: { input_modalities?: string[] };
  supported_parameters?: string[];
  pricing?: { prompt?: string; completion?: string };
}

const perMillion = (value?: string) => {
  const n = parseFloat(value ?? "0") * 1e6;
  if (!(n > 0)) return "0";
  return (n >= 10 ? n.toFixed(0) : n >= 1 ? n.toFixed(2).replace(/\.?0+$/, "") : n.toFixed(2)).replace(".", ",");
};

function capsOf(m: OrModel): string {
  const params = m.supported_parameters ?? [];
  return (
    ((m.architecture?.input_modalities ?? []).includes("image") ? "v" : "") +
    (params.includes("tools") ? "t" : "") +
    (params.includes("reasoning") || params.includes("include_reasoning") ? "d" : "") +
    (/cod(e|er|ex|ing)/i.test(`${m.id} ${(m.description ?? "").slice(0, 200)}`) ? "c" : "")
  );
}

export function useOpenRouterKey() {
  return useQuery({
    queryKey: ["feri", "openrouter", "key"],
    queryFn: async () => {
      const r = await fetch(apiUrl("/api/feri/openrouter/key"));
      return (r.ok ? await r.json() : { hasKey: false, masked: null }) as { hasKey: boolean; masked: string | null };
    },
  });
}

export function OpenRouterCatalog() {
  const { t } = useTranslation();
  const client = useQueryClient();
  const key = useOpenRouterKey();
  const { data: configs = [] } = useAdminModelConfigs();
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState<string | null>(null);
  const catalog = useQuery({
    queryKey: ["feri", "openrouter", "models"],
    queryFn: async () => {
      const r = await fetch("https://openrouter.ai/api/v1/models");
      if (!r.ok) throw new Error(String(r.status));
      return ((await r.json()) as { data: OrModel[] }).data;
    },
    staleTime: 600_000,
  });

  const added = useMemo(
    () => new Set(configs.filter((c) => c.providerId === "openrouter").map((c) => c.model)),
    [configs],
  );

  const saveKey = async () => {
    const r = await fetch(apiUrl("/api/feri/openrouter/key"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: draft }),
    });
    if (!r.ok) {
      toast.error(t("feri.common.error", { message: "sk-or-…" }));
      return;
    }
    setDraft("");
    toast.success(t("feri.openrouter.keySaved"));
    void key.refetch();
    void client.invalidateQueries({ queryKey: adminModelConfigsQuery.queryKey });
  };

  const add = async (m: OrModel, caps: string) => {
    if (!key.data?.hasKey) {
      toast.warning(t("feri.openrouter.needKey"));
      return;
    }
    setAdding(m.id);
    try {
      const r = await fetch(apiUrl("/api/feri/openrouter/add"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: m.id,
          label: (m.name ?? m.id).replace(/^[^:]+:\s*/, ""),
          vision: caps.includes("v"),
          tools: caps.includes("t"),
          thinking: caps.includes("d"),
          contextWindow: m.context_length || undefined,
          pricing: { input: parseFloat(m.pricing?.prompt ?? "0") * 1e6, output: parseFloat(m.pricing?.completion ?? "0") * 1e6 },
        }),
      });
      if (!r.ok) throw new Error(String(r.status));
      await client.invalidateQueries({ queryKey: adminModelConfigsQuery.queryKey });
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    } finally {
      setAdding(null);
    }
  };

  const all = catalog.data ?? [];
  const q = query.trim().toLowerCase();
  const visible = q ? all.filter((m) => `${m.id} ${m.name ?? ""}`.toLowerCase().includes(q)) : all;

  // Long lists render in steps so typing stays smooth.
  const [limit, setLimit] = useState(80);

  const rows: ModelRow[] = visible.slice(0, limit).map((m) => {
    const [org, ...rest] = m.id.split("/");
    const caps = capsOf(m);
    const free = parseFloat(m.pricing?.prompt ?? "0") === 0 && parseFloat(m.pricing?.completion ?? "0") === 0;
    return {
      key: m.id,
      ini: org.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase(),
      name: rest.join("/") || m.id,
      owner: `OpenRouter · ${org}`,
      id: m.id,
      caps,
      value: free ? t("feri.common.free") : `$${perMillion(m.pricing?.prompt)} / $${perMillion(m.pricing?.completion)}`,
      action: added.has(m.id) ? (
        <span className="inline-flex w-[110px] items-center justify-center gap-1 text-xs text-muted-foreground">
          <Check className="size-3.5" />
          {t("feri.openrouter.added")}
        </span>
      ) : (
        <Button variant="outline" size="sm" className="w-[110px]" disabled={adding === m.id} onClick={() => void add(m, caps)}>
          <Plus data-icon="inline-start" />
          {t("feri.openrouter.add")}
        </Button>
      ),
    };
  });

  return (
    <section className="@container space-y-3">
      <SectionTitle title={t("feri.openrouter.title")} description={t("feri.openrouter.description")} />
      <div className="divide-y divide-border/70 border-y">
        <SettingsRow title={t("feri.openrouter.key")} description={t("feri.openrouter.keyDescription")}>
          <div className="flex items-center gap-2">
            <Input
              type="password"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={key.data?.masked ?? "sk-or-v1-…"}
              className="font-mono"
              autoComplete="off"
            />
            {draft && (
              <Button size="sm" onClick={() => void saveKey()}>
                {t("feri.common.save")}
              </Button>
            )}
          </div>
        </SettingsRow>
      </div>
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => { setQuery(e.target.value); setLimit(80); }} placeholder={t("feri.openrouter.search")} className="pl-8" />
      </div>
      <div
        className="max-h-[620px] overflow-y-auto overscroll-contain"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollTop + el.clientHeight > el.scrollHeight - 400 && limit < visible.length) setLimit((n) => n + 80);
        }}
      >
        <ModelTable
          rows={rows}
          valueLabel={t("feri.openrouter.price")}
          valueWidth={96}
          actionWidth={110}
          countLabel={catalog.isError ? t("feri.openrouter.offline") : t("feri.openrouter.count", { count: visible.length })}
          empty={<p className="py-6 text-center text-sm text-muted-foreground">{catalog.isLoading ? t("feri.common.loading") : t("feri.local.searchEmpty")}</p>}
        />
      </div>
    </section>
  );
}
