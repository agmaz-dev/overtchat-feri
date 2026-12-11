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
import { apiUrl } from "@/lib/api-url";
import {
  type Download as DownloadJob,
  type LocalModel,
  estimateGb,
  fitsMemory,
  formatGb,
  guessCapabilities,
  isActiveDownload,
  post,
  recommended,
  unregisterLocalModel,
  useLocalAiRefresh,
  useLocalModels,
  useLocalSystem,
} from "@/lib/feri/client";
import { desktopBridge } from "@/lib/desktop";
import { useAutoRegister } from "@/lib/feri/useAutoRegister";
import { GREEN, GREY, type ModelRow, ModelTable, OfflineNotice, StatusPill, initialsOf } from "./parts";

type Format = "mlx" | "gguf";

const SEARCH_SORTS = {
  newest: { field: "createdAt", direction: "-1" },
  oldest: { field: "createdAt", direction: "1" },
  mostDownloaded: { field: "downloads", direction: "-1" },
} as const;

type SearchSort = keyof typeof SEARCH_SORTS | "recommended";

interface HfResult {
  id: string;
  pipeline_tag?: string;
  library_name?: string;
  tags?: string[];
  downloads?: number;
  createdAt?: string;
  catalog?: { name: string; owner: string; gb: number; caps: string };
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
  const [maxTokensInput, setMaxTokensInput] = useState("8192");
  const [tempInput, setTempInput] = useState("0.7");
  const [savingTokens, setSavingTokens] = useState(false);
  const ai = system.data?.aiMemoryGb;
  const currentMaxTokens = system.data?.maxTokens ?? 8192;
  const currentContextLength = system.data?.contextLength ?? 0;
  const currentTemperature = system.data?.temperature ?? null;

  useEffect(() => {
    if (system.data?.maxTokens) {
      setMaxTokensInput(String(system.data.maxTokens));
    }
    if (system.data?.temperature !== undefined) {
      setTempInput(system.data.temperature === null ? "" : String(system.data.temperature));
    }
  }, [system.data?.maxTokens, system.data?.temperature]);

  const saveTokenSettings = async (patch: { maxTokens?: number; contextLength?: number; temperature?: number | null }) => {
    setSavingTokens(true);
    try {
      const updated = await post<{ maxTokens: number; contextLength: number; temperature: number | null }>("settings", patch);
      setMaxTokensInput(String(updated.maxTokens));
      setTempInput(updated.temperature === null ? "" : String(updated.temperature));
      refresh("system");
      toast.success(
        patch.temperature !== undefined
          ? updated.temperature === null
            ? "Temperatur auf Modell-Standard (Auto) gestellt."
            : `Temperatur auf ${updated.temperature.toLocaleString("de-DE")} gespeichert.`
          : patch.contextLength !== undefined
            ? updated.contextLength === 0
              ? "Kontext-Fenster auf Automatisch gestellt."
              : `Kontext-Fenster auf ${updated.contextLength.toLocaleString("de-DE")} Tokens gesetzt.`
            : `Maximale Antwort-Tokens auf ${updated.maxTokens.toLocaleString("de-DE")} gespeichert.`,
      );
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    } finally {
      setSavingTokens(false);
    }
  };

  const applyCustomTemperature = () => {
    const cleaned = tempInput.trim().replace(",", ".");
    if (!cleaned) {
      if (currentTemperature !== null) void saveTokenSettings({ temperature: null });
      return;
    }
    const parsed = Number.parseFloat(cleaned);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.round(Math.max(0, Math.min(2, parsed)) * 100) / 100;
    setTempInput(String(clamped));
    if (clamped !== currentTemperature) {
      void saveTokenSettings({ temperature: clamped });
    }
  };

  const applyCustomMaxTokens = () => {
    const parsed = Number.parseInt(maxTokensInput.replace(/[^\d]/g, ""), 10);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(256, Math.min(32768, parsed));
    setMaxTokensInput(String(clamped));
    if (clamped !== currentMaxTokens) {
      void saveTokenSettings({ maxTokens: clamped });
    }
  };
  const loaded = models.data?.models ?? [];
  const downloads = useMemo(() => models.data?.downloads ?? [], [models.data]);
  useAutoRegister(desktopBridge()?.localMode ? [] : loaded);

  const loadedIds = new Set(loaded.map((m) => m.id));
  const pendingDownloads = downloads.filter((d) => d.format === format && d.status !== "done");
  const pendingRepos = new Set(pendingDownloads.map((d) => d.repo));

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

  const startDownload = async (repo: string, name: string, caps: string, quant = "Q4_K_M") => {
    try {
      await post("download", { repo, format, name, capabilities: caps, quant });
      refresh("models");
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    }
  };

  const loadButton = (repo: string, name: string, caps: string, gb: number | null) => {
    if (loadedIds.has(repo)) return <StatusPill label={t("feri.local.inChat")} color={GREEN} />;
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

  const cancelDownload = async (download: DownloadJob) => {
    try {
      await post("download/cancel", { id: download.id });
      refresh("models");
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    }
  };

  const discardDownload = async (download: DownloadJob) => {
    if (!window.confirm(t("feri.local.transferDiscardConfirm", { name: download.name }))) return;
    try {
      await post("download/discard", { id: download.id });
      refresh("models");
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    }
  };

  const downloadRows: ModelRow[] = pendingDownloads.map((download) => {
    const active = isActiveDownload(download);
    const percent = download.total ? Math.min(99, Math.floor(download.done / download.total * 100)) : undefined;
    const bytes = (value: number) => value < 1024 ** 3
      ? `${Math.round(value / 1024 ** 2).toLocaleString("de-DE")} MB`
      : formatGb(value);
    return {
      key: download.id,
      ini: initialsOf(download.name),
      name: download.name,
      owner: (
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          {download.format.toUpperCase()}
          {active && <progress className="h-2 w-24 accent-primary" max={100} value={percent}
            aria-label={t("feri.local.transferProgress")} />}
          {download.status === "cancelling" && t("feri.local.transferCancelling")}
          {!active && t(download.status === "error" ? "feri.local.transferFailed" : "feri.local.transferInterrupted")}
        </span>
      ),
      id: download.repo,
      caps: download.capabilities ?? "",
      value: download.total ? formatGb(download.total) : "–",
      metric: download.total
        ? `${bytes(download.done)} / ${bytes(download.total)}`
        : bytes(download.done),
      action: active ? (
        <Button size="sm" variant="outline" disabled={download.status === "cancelling"}
          onClick={() => void cancelDownload(download)}>{t("feri.local.transferCancel")}</Button>
      ) : (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="outline"
            onClick={() => void startDownload(download.repo, download.name, download.capabilities ?? "", download.quant)}>
            {t("feri.local.transferResume")}
          </Button>
          <Button size="icon-sm" variant="ghost" className="text-muted-foreground hover:text-destructive"
            aria-label={t("feri.local.transferDiscard")} title={t("feri.local.transferDiscard")}
            onClick={() => void discardDownload(download)}>
            <Trash2 />
          </Button>
        </div>
      ),
    };
  });

  const deleteModel = async (model: LocalModel) => {
    if (!window.confirm(t("feri.local.deleteConfirm", { name: model.name }))) return;
    try {
      await post("models/delete", { path: model.path });
      refresh("models");
      if (!desktopBridge()?.localMode) {
        await unregisterLocalModel(model.path);
        refresh("registered");
      }
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    }
  };

  const loadedRows: ModelRow[] = loaded.filter((model) => model.format === format).map((m) => ({
    key: m.path,
    ini: initialsOf(m.name),
    name: m.name,
    owner: `${m.id.split("/")[0]} · ${t("feri.local.local")} · ${m.format.toUpperCase()}`,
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
        <SettingsRow
          title="Maximale Antwort-Tokens"
          description="Bestimmt, wie lang Antworten lokaler Modelle maximal sein dürfen (256 bis 32.768)."
          controlAlign="end"
        >
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {[2048, 4096, 8192, 16384].map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={currentMaxTokens === preset ? "default" : "outline"}
                disabled={savingTokens || !system.data}
                onClick={() => void saveTokenSettings({ maxTokens: preset })}
                className="h-8 px-2.5 text-xs tabular-nums"
              >
                {preset.toLocaleString("de-DE")}
              </Button>
            ))}
            <Input
              type="number"
              min={256}
              max={32768}
              step={256}
              value={maxTokensInput}
              disabled={savingTokens || !system.data}
              onChange={(e) => setMaxTokensInput(e.target.value)}
              onBlur={applyCustomMaxTokens}
              onKeyDown={(e) => e.key === "Enter" && applyCustomMaxTokens()}
              className="h-8 w-24 text-right font-mono text-xs tabular-nums"
              aria-label="Maximale Antwort-Tokens"
            />
          </div>
        </SettingsRow>
        <SettingsRow
          title="Kontext-Fenster (GGUF)"
          description={
            system.data
              ? `Auto nutzt auf diesem Mac ${system.data.memoryGb <= 24 ? "8.192" : "32.768"} Tokens (gilt ab dem nächsten GGUF-Start).`
              : "Automatisch passend zum RAM oder manuell festlegen."
          }
          controlAlign="end"
        >
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {[
              { value: 0, label: "Auto" },
              { value: 4096, label: "4K" },
              { value: 8192, label: "8K" },
              { value: 16384, label: "16K" },
              { value: 32768, label: "32K" },
            ].map((opt) => (
              <Button
                key={opt.value}
                type="button"
                size="sm"
                variant={currentContextLength === opt.value ? "default" : "outline"}
                disabled={savingTokens || !system.data}
                onClick={() => void saveTokenSettings({ contextLength: opt.value })}
                className="h-8 px-2.5 text-xs tabular-nums"
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </SettingsRow>
        <SettingsRow
          title="Temperatur (Genauigkeit vs. Kreativität)"
          description="Niedriger (0,2–0,5) = sachlicher & weniger Halluzinationen. Höher (0,7–1,0) = kreativer."
          controlAlign="end"
        >
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {[
              { value: null as number | null, label: "Auto" },
              { value: 0.2, label: "0,2" },
              { value: 0.5, label: "0,5" },
              { value: 0.7, label: "0,7" },
              { value: 1.0, label: "1,0" },
            ].map((opt) => (
              <Button
                key={String(opt.value)}
                type="button"
                size="sm"
                variant={currentTemperature === opt.value ? "default" : "outline"}
                disabled={savingTokens || !system.data}
                onClick={() => void saveTokenSettings({ temperature: opt.value })}
                className="h-8 px-2.5 text-xs tabular-nums"
              >
                {opt.label}
              </Button>
            ))}
            <Input
              type="number"
              min={0}
              max={2}
              step={0.1}
              placeholder="Auto"
              value={tempInput}
              disabled={savingTokens || !system.data}
              onChange={(e) => setTempInput(e.target.value)}
              onBlur={applyCustomTemperature}
              onKeyDown={(e) => e.key === "Enter" && applyCustomTemperature()}
              className="h-8 w-20 text-right font-mono text-xs tabular-nums"
              aria-label="Temperatur"
            />
          </div>
        </SettingsRow>
      </SettingsSection>

      <section className="@container space-y-3">
        <SectionTitle title={t("feri.local.loadedTitle")} description={t("feri.local.loadedDescription")} />
        <ModelTable
          compact
          rows={[...downloadRows, ...loadedRows]}
          metricLabel={t("feri.local.transferProgress")}
          valueLabel={t("feri.local.columns.size")}
          valueWidth={56}
          actionWidth={118}
          empty={<p className="py-6 text-center text-sm text-muted-foreground">{t("feri.local.loadedEmpty")}</p>}
        />
      </section>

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
          <HfSearch format={format} onSelectFormat={setFormat} aiMemoryGb={ai} pendingRepos={pendingRepos} loadButton={loadButton} fitPill={fitPill} />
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

function compactDownloads(count: number, language: string): string {
  const scale = count >= 1_000_000 ? 1_000_000 : count >= 1_000 ? 1_000 : 1;
  const suffix = scale === 1_000_000 ? "M" : scale === 1_000 ? "K" : "";
  return `${(count / scale).toLocaleString(language, { maximumFractionDigits: 1 })}${suffix}`;
}

function HfSearch({
  format,
  onSelectFormat,
  aiMemoryGb,
  pendingRepos,
  loadButton,
  fitPill,
}: {
  format: Format;
  onSelectFormat: (format: Format) => void;
  aiMemoryGb: number | undefined;
  pendingRepos: ReadonlySet<string>;
  loadButton: (repo: string, name: string, caps: string, gb: number | null) => React.ReactNode;
  fitPill: (gb: number | null) => React.ReactNode;
}) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [preferredSort, setSort] = useLocalStorage<SearchSort>("feri.hfSearchSort", "newest");
  const term = query.trim();
  const sort = preferredSort === "recommended" && term ? "newest" : preferredSort;
  const [searchResult, setSearchResult] = useState<{
    format: Format;
    sort: SearchSort;
    term: string;
    rows: HfResult[];
    otherFormat?: Format;
    unavailable?: boolean;
  }>();
  const current = searchResult?.format === format && searchResult.sort === sort && searchResult.term === term
    ? searchResult : undefined;
  const catalog: HfResult[] = sort === "recommended"
    ? recommended(aiMemoryGb).map((model) => ({
        id: model[format],
        catalog: { name: model.name, owner: model.org, gb: model.gb, caps: model.caps },
        downloads: current?.rows.find((row) => row.id === model[format])?.downloads,
      }))
    : [];
  const results = sort === "recommended" ? catalog : current?.rows ?? [];

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      async function search(params: URLSearchParams): Promise<HfResult[]> {
        const response = await fetch(apiUrl(`/api/feri/hf/models?${params}`), { signal: controller.signal });
        if (!response.ok) throw new Error("Hugging Face search failed");
        return await response.json() as HfResult[];
      }
      try {
        if (sort === "recommended") {
          const rows = await Promise.all(recommended(aiMemoryGb).map(async (model) => {
            const id = model[format];
            const matches = await search(new URLSearchParams({ search: id, filter: format, limit: "5" }));
            return matches.find((entry) => entry.id.toLowerCase() === id.toLowerCase()) ?? { id };
          }));
          if (!controller.signal.aborted) setSearchResult({ format, sort, term, rows });
          return;
        }
        const repo = repoFromLink(term);
        const searchTerm = repo ?? term;
        const alternateTerm = repo?.split("/")[1] ?? term.replace(/\s+/g, "-");
        const order = SEARCH_SORTS[sort];
        async function findModels(targetFormat: Format): Promise<HfResult[]> {
          const params = new URLSearchParams({
            sort: order.field, direction: order.direction, limit: "25", filter: targetFormat,
          });
          for (const field of ["createdAt", "downloads", "library_name", "pipeline_tag", "tags"]) {
            params.append("expand[]", field);
          }
          const requests = searchTerm
            ? [...new Set([searchTerm, alternateTerm])].map((name) => {
                const request = new URLSearchParams(params);
                request.set("search", name);
                return request;
              })
            : ["text-generation", "image-text-to-text"].map((tag) => {
                const request = new URLSearchParams(params);
                request.set("pipeline_tag", tag);
                return request;
              });
          const matches = (await Promise.all(requests.map(search))).flat().filter(
            (model) => model.library_name === targetFormat || model.tags?.includes(targetFormat),
          );
          const unique = [...new Map(matches.map((model) => [model.id, model])).values()];
          unique.sort((a, b) => {
            if (repo) {
              const exact = Number(b.id.toLowerCase() === repo.toLowerCase()) - Number(a.id.toLowerCase() === repo.toLowerCase());
              if (exact) return exact;
            }
            if (sort === "mostDownloaded") return (b.downloads ?? 0) - (a.downloads ?? 0);
            if (!a.createdAt) return b.createdAt ? 1 : 0;
            if (!b.createdAt) return -1;
            return sort === "newest"
              ? b.createdAt.localeCompare(a.createdAt)
              : a.createdAt.localeCompare(b.createdAt);
          });
          return unique.slice(0, 25);
        }
        const rows = await findModels(format);
        const alternative = format === "mlx" ? "gguf" : "mlx";
        const otherFormat = term && rows.length === 0 && (await findModels(alternative)).length > 0
          ? alternative : undefined;
        if (!controller.signal.aborted) setSearchResult({ format, sort, term, rows, otherFormat });
      } catch {
        if (!controller.signal.aborted) setSearchResult({ format, sort, term, rows: [], unavailable: true });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, format, sort, aiMemoryGb]);

  const rows: ModelRow[] = useMemo(
    () =>
      results.filter((r) => !pendingRepos.has(r.id)).map((r) => {
        const gb = r.catalog?.gb ?? estimateGb(r.id);
        const name = r.catalog?.name ?? prettyName(r.id);
        const caps = r.catalog?.caps ?? guessCapabilities(r.id, r.pipeline_tag, r.tags);
        return {
          key: r.id,
          ini: initialsOf(name),
          name,
          owner: `${r.catalog?.owner ?? r.id.split("/")[0]} · ${format.toUpperCase()}`,
          metric: r.downloads === undefined ? undefined : (
            <span title={r.downloads.toLocaleString(i18n.language)}>
              {compactDownloads(r.downloads, i18n.language)}
            </span>
          ),
          id: r.id,
          caps,
          value: gb == null ? "–" : `≈ ${gb.toLocaleString("de-DE")} GB`,
          status: fitPill(gb),
          action: loadButton(r.id, name, caps, gb),
        };
      }),
    [results, pendingRepos, loadButton, fitPill, format, i18n.language],
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("feri.local.searchPlaceholder")} className="pl-8" />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          {t("feri.local.searchSortLabel")}
          <select
            className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground"
            value={sort}
            onChange={(e) => {
              const next = e.target.value as SearchSort;
              if (next === "recommended") setQuery("");
              setSort(next);
            }}
          >
            <option value="newest">{t("feri.local.searchSortNewest")}</option>
            <option value="oldest">{t("feri.local.searchSortOldest")}</option>
            <option value="mostDownloaded">{t("feri.local.searchSortMostDownloaded")}</option>
            <option value="recommended">{t("feri.local.searchSortRecommended")}</option>
          </select>
        </label>
      </div>
      <ModelTable
        compact
        rows={rows}
        metricLabel={t("feri.local.downloadCount")}
        valueLabel={t("feri.local.columns.size")}
        valueWidth={56}
        actionWidth={118}
        empty={
          <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-muted-foreground">
            <p>{!current ? t("feri.common.loading") : current.unavailable
              ? t("feri.local.searchUnavailable") : t("feri.local.searchEmpty")}</p>
            {current?.otherFormat && (
              <Button variant="outline" size="sm" onClick={() => {
                if (current.otherFormat) onSelectFormat(current.otherFormat);
              }}>
                {t("feri.local.searchOtherFormat", { format: current.otherFormat.toUpperCase() })}
              </Button>
            )}
          </div>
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
