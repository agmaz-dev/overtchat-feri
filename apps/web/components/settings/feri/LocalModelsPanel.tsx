"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Download, ExternalLink, Globe, Link2, RotateCw, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { SettingsChoiceGroup } from "@/components/settings/SettingsChoiceGroup";
import { SettingsPage, SettingsPageHeader, SettingsRow, SettingsSection } from "@/components/settings/SettingsRows";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { desktopBridge } from "@/lib/desktop";
import { apiUrl } from "@/lib/api-url";
import {
  type CatalogModel,
  type Download as DownloadJob,
  type LocalModel,
  estimateGb,
  fitsMemory,
  formatGb,
  guessCapabilities,
  post,
  recommended,
  unregisterLocalModel,
  useLocalAiRefresh,
  useLocalModels,
  useLocalSystem,
} from "@/lib/feri/client";
import { useAutoRegister } from "@/lib/feri/useAutoRegister";
import { GREEN, GREY, type ModelRow, ModelTable, OfflineNotice, StatusPill, initialsOf } from "./parts";

type Format = "mlx" | "gguf";

interface HfResult {
  id: string;
  pipeline_tag?: string;
  tags?: string[];
  downloads?: number;
}

function prettyName(repo: string): string {
  return repo
    .split("/")
    .pop()!
    .replace(/[-_](\d+bit|MLX|GGUF|MXFP4.*|Q\d.*)$/gi, "")
    .replace(/[-_](\d+bit|MLX|GGUF)$/gi, "")
    .replace(/-Instruct(-\d+)?$/i, "")
    .replace(/[-_]/g, " ");
}

/** "https://huggingface.co/org/name/tree/main" or "org/name" → "org/name". */
export function repoFromLink(text: string): string | null {
  const trimmed = text.trim().replace(/^https?:\/\/(www\.)?huggingface\.co\//, "");
  const match = /^([\w.-]+)\/([\w.-]+)/.exec(trimmed);
  return match ? `${match[1]}/${match[2]}` : null;
}

export function LocalModelsPanel() {
  const { t } = useTranslation();
  const system = useLocalSystem();
  const models = useLocalModels();
  const refresh = useLocalAiRefresh();
  const [format, setFormat] = useLocalStorage<Format>("feri.localFormat", "mlx");
  const [mode, setMode] = useState<"search" | "browser">("search");
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState("");
  const ai = system.data?.aiMemoryGb;
  const loaded = models.data?.models ?? [];
  const downloads = useMemo(() => models.data?.downloads ?? [], [models.data]);
  useAutoRegister(loaded);

  const loadedIds = new Set(loaded.map((m) => m.id));
  const activeDownload = (repo: string): DownloadJob | undefined =>
    downloads.find((d) => d.repo === repo && (d.status === "starting" || d.status === "downloading"));

  // Report failed downloads once.
  const reported = useRef(new Set<string>());
  useEffect(() => {
    for (const d of downloads) {
      if (d.status === "error" && !reported.current.has(d.id)) {
        reported.current.add(d.id);
        toast.error(t("feri.common.error", { message: d.error ?? d.repo }));
      }
      if (d.status === "done" && !reported.current.has(d.id)) {
        reported.current.add(d.id);
        refresh("models");
      }
    }
  }, [downloads, refresh, t]);

  const startDownload = async (repo: string, name: string, caps: string) => {
    try {
      await post("download", { repo, format: repo.toLowerCase().includes("gguf") ? "gguf" : "mlx", name, capabilities: caps, quant: "Q4_K_M" });
      refresh("models");
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    }
  };

  const loadButton = (repo: string, name: string, caps: string, gb: number | null) => {
    const job = activeDownload(repo);
    if (loadedIds.has(repo)) return <StatusPill label={t("feri.local.inChat")} color={GREEN} />;
    if (job) {
      const percent = job.total ? Math.min(99, Math.round((job.done / job.total) * 100)) : 0;
      return (
        <span className="w-[118px] text-center text-xs tabular-nums text-muted-foreground">
          {job.status === "starting" ? t("feri.local.queued") : t("feri.local.loading", { percent })}
        </span>
      );
    }
    const fits = gb == null || fitsMemory(gb, ai);
    return (
      <Button variant="outline" size="sm" className="w-[118px]" onClick={() => void startDownload(repo, name, caps)}>
        <Download data-icon="inline-start" />
        {fits ? t("feri.local.load") : t("feri.local.loadAnyway")}
      </Button>
    );
  };

  const fitPill = (gb: number | null) =>
    gb == null ? undefined : fitsMemory(gb, ai) ? (
      <StatusPill label={t("feri.local.fits")} color={GREEN} />
    ) : (
      <StatusPill label={t("feri.local.tooBig")} color={GREY} />
    );

  const catalogRow = (m: CatalogModel): ModelRow => {
    const repo = format === "gguf" ? m.gguf : m.mlx;
    return {
      key: repo,
      ini: m.ini,
      name: m.name,
      owner: m.org,
      id: format === "gguf" ? `${repo} · Q4_K_M` : repo,
      caps: m.caps,
      value: `${m.gb.toLocaleString("de-DE")} GB`,
      status: fitPill(m.gb),
      action: loadButton(repo, m.name, m.caps, m.gb),
    };
  };

  const deleteModel = async (model: LocalModel) => {
    if (!window.confirm(t("feri.local.deleteConfirm", { name: model.name }))) return;
    try {
      await post("models/delete", { path: model.path });
      await unregisterLocalModel(model.path);
      refresh("models", "registered");
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    }
  };

  const loadedRows: ModelRow[] = loaded.map((m) => ({
    key: m.path,
    ini: initialsOf(m.name),
    name: m.name,
    owner: `${m.id.split("/")[0]} · ${t("feri.local.local")}`,
    id: m.id,
    caps: m.capabilities,
    value: formatGb(m.sizeBytes),
    action: (
      <Button
        variant="ghost"
        size="sm"
        className="w-[118px] text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        onClick={() => void deleteModel(m)}
      >
        <Trash2 data-icon="inline-start" />
        {t("feri.common.delete")}
      </Button>
    ),
  }));

  const addByLink = () => {
    const repo = repoFromLink(link);
    if (!repo) return;
    void startDownload(repo, prettyName(repo), guessCapabilities(repo));
    setLink("");
    setLinkOpen(false);
  };

  const browsing = mode === "browser";

  return (
    <SettingsPage>
      {!browsing && (
        <SettingsPageHeader
          title={t("feri.local.title")}
          description={t("feri.local.description")}
          action={
            <Button size="sm" onClick={() => setLinkOpen((v) => !v)}>
              <Link2 data-icon="inline-start" />
              {t("feri.local.addByLink")}
            </Button>
          }
        />
      )}
      {linkOpen && !browsing && (
        <div className="flex items-center gap-2">
          <Input
            autoFocus
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addByLink()}
            placeholder={t("feri.local.addByLinkPrompt")}
            className="font-mono"
          />
          <Button size="sm" disabled={!repoFromLink(link)} onClick={addByLink}>
            <Download data-icon="inline-start" />
            {t("feri.local.load")}
          </Button>
        </div>
      )}
      <OfflineNotice error={system.error ?? models.error} />

      {!browsing && (
        <SettingsSection title={t("feri.local.deviceTitle")} description={t("feri.local.deviceDescription")}>
          <SettingsRow title={t("feri.local.device")} controlAlign="end">
            <span className="text-xs text-muted-foreground">{system.data?.device ?? "…"}</span>
          </SettingsRow>
          <SettingsRow title={t("feri.local.memory")} description={t("feri.local.memoryDescription")} controlAlign="end">
            <span className="text-xs text-muted-foreground">
              {system.data ? t("feri.local.memoryValue", { ai: system.data.aiMemoryGb, total: system.data.memoryGb }) : "…"}
            </span>
          </SettingsRow>
          <SettingsRow
            title={t("feri.local.format")}
            description={
              format === "gguf" && system.data && !system.data.llamaCpp
                ? `${t("feri.local.formatDescription")} ${t("feri.local.ggufMissing")}`
                : t("feri.local.formatDescription")
            }
            controlAlign="end"
          >
            <SettingsChoiceGroup
              label={t("feri.local.format")}
              value={format}
              onValueChange={(v) => setFormat(v as Format)}
              options={[
                { value: "mlx", label: "MLX" },
                { value: "gguf", label: "GGUF" },
              ]}
              className="w-[240px]"
            />
          </SettingsRow>
        </SettingsSection>
      )}

      {!browsing && (
        <section className="@container space-y-3">
          <SectionTitle title={t("feri.local.recommendedTitle")} description={t("feri.local.recommendedDescription")} />
          <ModelTable
            rows={ai ? recommended(ai).map(catalogRow) : []}
            valueLabel={t("feri.local.columns.size")}
            valueWidth={56}
            actionWidth={118}
          />
        </section>
      )}

      {!browsing && (
        <section className="@container space-y-3">
          <SectionTitle title={t("feri.local.loadedTitle")} description={t("feri.local.loadedDescription")} />
          <ModelTable
            rows={loadedRows}
            valueLabel={t("feri.local.columns.size")}
            valueWidth={56}
            actionWidth={118}
            empty={<p className="py-6 text-center text-sm text-muted-foreground">{t("feri.local.loadedEmpty")}</p>}
          />
        </section>
      )}

      <section className="@container space-y-3">
        <SectionTitle title={t("feri.local.searchTitle")} description={t("feri.local.searchDescription")} />
        <div className="max-w-[320px]">
          <SettingsChoiceGroup
            label={t("feri.local.searchTitle")}
            value={mode}
            onValueChange={(v) => setMode(v as "search" | "browser")}
            options={[
              { value: "search", label: (<><Search />{t("feri.local.modeSearch")}</>) },
              { value: "browser", label: (<><Globe />{t("feri.local.modeBrowser")}</>) },
            ]}
          />
        </div>
        {browsing ? (
          <HfBrowser format={format} onLoad={(repo) => void startDownload(repo, prettyName(repo), guessCapabilities(repo))} />
        ) : (
          <HfSearch format={format} loadButton={loadButton} fitPill={fitPill} />
        )}
      </section>
    </SettingsPage>
  );
}

export function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="min-w-0">
      <h2 className="text-sm font-semibold leading-6 tracking-tight">{title}</h2>
      {description && <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>}
    </div>
  );
}

function HfSearch({
  format,
  loadButton,
  fitPill,
}: {
  format: Format;
  loadButton: (repo: string, name: string, caps: string, gb: number | null) => React.ReactNode;
  fitPill: (gb: number | null) => React.ReactNode;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<HfResult[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      try {
        const repo = repoFromLink(query);
        const params = new URLSearchParams({ sort: "downloads", limit: "25" });
        params.set(format === "gguf" ? "filter" : "library", format === "gguf" ? "gguf" : "mlx");
        if (query.trim()) params.set("search", repo && query.includes("/") ? repo : query.trim());
        const [text, vision] = await Promise.all(
          ["text-generation", "image-text-to-text"].map(async (tag) => {
            params.set("pipeline_tag", tag);
            const r = await fetch(apiUrl(`/api/feri/hf/models?${params}`), { signal: controller.signal });
            return r.ok ? ((await r.json()) as HfResult[]) : [];
          }),
        );
        const merged = [...text, ...vision].sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0)).slice(0, 25);
        setResults(merged);
      } catch {
        // Aborted or offline: keep the last results.
      } finally {
        setBusy(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, format]);

  const rows: ModelRow[] = useMemo(
    () =>
      results.map((r) => {
        const gb = estimateGb(r.id);
        const name = prettyName(r.id);
        const caps = guessCapabilities(r.id, r.pipeline_tag, r.tags);
        return {
          key: r.id,
          ini: initialsOf(name),
          name,
          owner: r.id.split("/")[0],
          id: r.id,
          caps,
          value: gb == null ? "–" : `≈ ${gb.toLocaleString("de-DE")} GB`,
          status: fitPill(gb),
          action: loadButton(r.id, name, caps, gb),
        };
      }),
    [results, loadButton, fitPill],
  );

  return (
    <>
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("feri.local.searchPlaceholder")} className="pl-8" />
      </div>
      <ModelTable
        rows={rows}
        valueLabel={t("feri.local.columns.size")}
        valueWidth={64}
        actionWidth={118}
        empty={
          <p className="py-6 text-center text-sm text-muted-foreground">
            {busy ? t("feri.common.loading") : t("feri.local.searchEmpty")}
          </p>
        }
      />
    </>
  );
}

function HfBrowser({ format, onLoad }: { format: Format; onLoad: (repo: string) => void }) {
  const { t } = useTranslation();
  const bridge = desktopBridge();
  const url = `https://huggingface.co/models?library=${format}&sort=trending`;
  const [link, setLink] = useState("");
  const open = () => (bridge?.openInBrowser ? void bridge.openInBrowser(url) : window.open(url, "_blank", "noopener"));
  useEffect(() => {
    if (bridge?.openInBrowser) void bridge.openInBrowser(url);
  }, [bridge, url]);
  const repo = repoFromLink(link);
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border" style={{ minHeight: 360 }}>
      <div className="flex items-center gap-1 border-b bg-muted/30 px-2 py-1.5">
        <Button variant="ghost" size="icon-sm" disabled aria-hidden><ArrowLeft /></Button>
        <Button variant="ghost" size="icon-sm" disabled aria-hidden><ArrowRight /></Button>
        <Button variant="ghost" size="icon-sm" onClick={open} aria-label="Neu laden"><RotateCw /></Button>
        <div className="mx-1 flex h-7 min-w-0 flex-1 items-center truncate rounded-md border border-input px-2.5 font-mono text-xs text-muted-foreground dark:bg-input/30">
          huggingface.co/models?library={format}&amp;sort=trending
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => window.open(url, "_blank", "noopener")} aria-label={t("feri.local.openExternal")}>
          <ExternalLink />
        </Button>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <span className="text-sm font-medium">huggingface.co</span>
        <span className="max-w-md text-xs leading-5 text-muted-foreground">
          {bridge?.openInBrowser ? t("feri.local.browserHint") : t("feri.local.browserWeb")}
        </span>
        <Button variant="outline" size="sm" onClick={open}>
          <Globe data-icon="inline-start" />
          {t("feri.local.openExternal")}
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-3 py-2">
        <span className="text-xs text-muted-foreground">{t("feri.local.browserHint")}</span>
        <div className="flex min-w-[320px] flex-1 items-center gap-2 md:max-w-md">
          <Input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="huggingface.co/…"
            className="h-7! font-mono text-xs"
          />
          <Button
            size="sm"
            disabled={!repo}
            onClick={() => {
              if (repo) onLoad(repo);
              setLink("");
            }}
          >
            <Download data-icon="inline-start" />
            {t("feri.local.browserLoad")}
          </Button>
        </div>
      </div>
    </div>
  );
}
