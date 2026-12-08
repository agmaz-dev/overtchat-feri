"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Brain, Check, FileText, Info, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { SettingsChoiceGroup } from "@/components/settings/SettingsChoiceGroup";
import { SettingsPage, SettingsPageHeader, SettingsRow, SettingsSection } from "@/components/settings/SettingsRows";
import { apiUrl } from "@/lib/api-url";
import { chatListQuery } from "@/lib/queries/chats";
import { useLocalStorage } from "@/lib/useLocalStorage";
import {
  type LocalModel,
  type TrainingState,
  type TunedModel,
  formatGb,
  isTrainingActive,
  localAi,
  post,
  unregisterLocalModel,
  useLocalAiRefresh,
  useLocalModels,
  useTraining,
  useTunedModels,
} from "@/lib/feri/client";
import { useAutoRegister } from "@/lib/feri/useAutoRegister";
import { GREEN, Initials, OfflineNotice, StatusPill, initialsOf } from "./parts";
import { SectionTitle } from "./LocalModelsPanel";

type Strength = "l" | "m" | "s";
const FACTOR: Record<Strength, number> = { l: 0.5, m: 1, s: 2.25 };
const EPOCHS: Record<Strength, number> = { l: 1, m: 3, s: 5 };

const gbOf = (model: LocalModel) => model.sizeBytes / 1024 ** 3;

function useDurationText() {
  const { t } = useTranslation();
  return (minutes: number) => {
    const m = Math.max(5, Math.round(minutes / 5) * 5);
    if (m < 60) return t("feri.tuning.minutes", { count: m });
    const h = Math.floor(m / 60);
    const rest = m % 60;
    return rest ? t("feri.tuning.hoursMinutes", { hours: h, minutes: rest }) : t("feri.tuning.hours", { count: h });
  };
}

const fmt = (n: number) => n.toFixed(2).replace(".", ",");

export function FinetuningPanel() {
  const { t } = useTranslation();
  const models = useLocalModels();
  const tuned = useTunedModels();
  const training = useTraining();
  const refresh = useLocalAiRefresh();
  const duration = useDurationText();
  const state = training.data;
  const active = isTrainingActive(state);

  const bases = (models.data?.models ?? []).filter((m) => m.format === "mlx");
  const [basePath, setBasePath] = useLocalStorage<string>("feri.tuningBase", "");
  const base = bases.find((m) => m.path === basePath) ?? bases[0];
  const [strength, setStrength] = useState<Strength>("m");
  const [autoStop, setAutoStop] = useState(true);
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [fromChats, setFromChats] = useState(false);
  const [chatIds, setChatIds] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  useAutoRegister(useMemo(() => (tuned.data?.models ?? []).map((m) => ({ path: m.path, name: m.name })), [tuned.data]));

  // Finished or failed runs: tell the person once and clear the state.
  const seen = useRef<string | null>(null);
  useEffect(() => {
    if (!state) return;
    const key = `${state.status}:${state.result?.path ?? state.message ?? ""}`;
    if (seen.current === key) return;
    seen.current = key;
    if (state.status === "done") {
      const text = t("feri.tuning.finished", { name: state.result?.name ?? state.name });
      toast.success(text);
      void fetch(apiUrl("/api/feri/telegram"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      }).catch(() => undefined);
      void post("training/reset").then(() => refresh("training", "tuned"));
    } else if (state.status === "error") {
      toast.error(t("feri.tuning.failed", { message: state.message ?? "" }));
      void post("training/reset").then(() => refresh("training"));
    }
  }, [state, refresh, t]);

  const name = nameDraft ?? (base ? `${base.name} · Feri` : "");
  const minutes = base ? Math.round(gbOf(base) * 4.1) * FACTOR[strength] : 20;
  const memory = base ? `${Math.max(2, Math.round(gbOf(base) * 2.3))} GB` : "–";
  const uploads = state?.uploads ?? [];
  const percent = state?.iters ? Math.min(100, Math.round(((state.iter ?? 0) / state.iters) * 100)) : 0;
  const eta = state?.etaSeconds ? duration(state.etaSeconds / 60) : null;

  const upload = async (files: FileList | File[]) => {
    for (const file of Array.from(files)) {
      try {
        await localAi(`upload?name=${encodeURIComponent(file.name)}`, {
          method: "POST",
          body: await file.arrayBuffer(),
          headers: { "Content-Type": "application/octet-stream" },
        });
      } catch (error) {
        toast.error(t("feri.common.error", { message: (error as Error).message }));
      }
    }
    refresh("training");
  };

  const start = async () => {
    if (!base) return;
    if (!uploads.length && !(fromChats && chatIds.length)) {
      toast.warning(t("feri.tuning.needData"));
      return;
    }
    setStarting(true);
    try {
      let chats: unknown[] = [];
      if (fromChats && chatIds.length) {
        const response = await fetch(apiUrl("/api/feri/training-chats"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatIds }),
        });
        chats = ((await response.json()) as { examples?: unknown[] }).examples ?? [];
      }
      const prefix = `${base.name} · `;
      const clean = name.trim().startsWith(prefix) ? name.trim().slice(prefix.length) : name.trim();
      await post("training/start", {
        base: base.path,
        baseName: base.name,
        name: clean || "Feri",
        strength,
        autoStop,
        uploads: uploads.map((u) => u.id),
        chats,
        format: "mlx",
      });
      refresh("training");
      document.querySelector("[data-settings-scroll]")?.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    } finally {
      setStarting(false);
    }
  };

  const stop = async (keep: boolean) => {
    setAsking(false);
    await post("training/stop", { keep }).catch(() => undefined);
    refresh("training");
  };

  const runningName = state?.baseName && state?.name ? `${state.baseName} · ${state.name}` : state?.name;
  const valLosses = state?.valLosses ?? [];
  const first = valLosses[0]?.[1];
  const last = valLosses.at(-1)?.[1];
  const improving = last != null && state?.bestVal != null && last <= state.bestVal + 0.005;
  const pass = state?.iters ? Math.max(1, Math.ceil(((state.iter ?? 0) / state.iters) * EPOCHS[(state.strength as Strength) ?? "m"])) : 1;

  const statusLine = () => {
    if (!state) return "";
    if (state.status === "fusing" || state.status === "stopping") return t("feri.tuning.fusing");
    if (state.status === "paused") return t("feri.tuning.paused");
    if (!state.iter) return t("feri.tuning.preparing");
    const parts = [t("feri.tuning.pass", { current: pass, total: EPOCHS[(state.strength as Strength) ?? "m"] })];
    if (first != null && last != null) {
      parts.push(`${t("feri.tuning.checkValue", { first: fmt(first), current: fmt(last) })} · ${improving ? t("feri.tuning.improving") : t("feri.tuning.stable")}`);
    }
    return parts.join(" · ");
  };

  const stopButton = (
    <Button variant="outline" size="sm" className="w-24" onClick={() => setAsking(true)}>
      {t("feri.tuning.stop")}
    </Button>
  );

  return (
    <SettingsPage>
      <SettingsPageHeader title={t("feri.tuning.title")} description={t("feri.tuning.description")} />
      <OfflineNotice error={models.error ?? training.error} />

      {active && state && (
        <section className="@container space-y-3">
          <SectionTitle title={t("feri.tuning.progressTitle")} description={t("feri.tuning.progressDescription")} />
          <div className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-medium">{runningName}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {eta ? t("feri.tuning.barRunning", { percent, eta }) : `${percent} %`}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${percent}%` }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">{statusLine()}</span>
              <span className="flex gap-2">
                {state.status === "running" && (
                  <Button variant="outline" size="sm" className="w-20" onClick={() => void post("training/pause").then(() => refresh("training"))}>
                    {t("feri.tuning.pause")}
                  </Button>
                )}
                {state.status === "paused" && (
                  <Button variant="outline" size="sm" className="w-20" onClick={() => void post("training/resume").then(() => refresh("training"))}>
                    {t("feri.tuning.resume")}
                  </Button>
                )}
                {(state.status === "running" || state.status === "paused") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-24 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setAsking(true)}
                  >
                    {t("feri.tuning.stop")}
                  </Button>
                )}
              </span>
            </div>
          </div>
        </section>
      )}

      <section className="@container space-y-3">
        <SectionTitle title={t("feri.tuning.baseTitle")} description={t("feri.tuning.baseDescription")} />
        <div className="divide-y divide-border/70 border-y">
          {bases.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t("feri.tuning.baseEmpty")}</p>}
          {bases.map((m) => (
            <div key={m.path} className="flex items-center gap-3 py-3">
              <Initials text={initialsOf(m.name)} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium leading-5">{m.name}</div>
                <p className="mt-0.5 truncate font-mono text-xs leading-5 text-muted-foreground">
                  {m.id} · {formatGb(m.sizeBytes)}
                </p>
              </div>
              {base?.path === m.path ? (
                <span className="inline-flex w-24 items-center justify-center gap-1 text-xs text-foreground">
                  <Check className="size-3.5" />
                  {t("feri.tuning.selected")}
                </span>
              ) : (
                <Button variant="outline" size="sm" className="w-24" disabled={active} onClick={() => { setBasePath(m.path); setNameDraft(null); }}>
                  {t("feri.tuning.select")}
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="@container space-y-3">
        <SectionTitle title={t("feri.tuning.dataTitle")} description={t("feri.tuning.dataDescription")} />
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); void upload(e.dataTransfer.files); }}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-6 py-6 text-center motion-colors ${dragging ? "border-ring bg-accent/40" : "bg-muted/20"}`}
        >
          <FileText className="size-5 text-muted-foreground" />
          <span className="text-sm font-medium">{t("feri.tuning.dropTitle")}</span>
          <span className="text-xs text-muted-foreground">{t("feri.tuning.dropHint")}</span>
          <span className="mt-1">
            <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
              <Plus data-icon="inline-start" />
              {t("feri.tuning.chooseFiles")}
            </Button>
          </span>
          <input
            ref={fileInput}
            type="file"
            multiple
            accept=".jsonl,.json,.txt,.md,.pdf"
            className="hidden"
            onChange={(e) => { if (e.target.files) void upload(e.target.files); e.target.value = ""; }}
          />
        </div>
        {uploads.length > 0 && (
          <div className="divide-y divide-border/70 border-y">
            {uploads.map((u) => (
              <div key={u.id} className="flex items-center gap-3 py-2.5">
                <FileText className="size-4 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-sm">{u.name}</span>
                <span className="text-xs text-muted-foreground">{t("feri.tuning.examples", { count: u.count })}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("feri.common.delete")}
                  onClick={() => void post("training/upload/delete", { id: u.id }).then(() => refresh("training"))}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        )}
        <div className="divide-y divide-border/70 border-y">
          <SettingsRow title={t("feri.tuning.fromChats")} description={fromChats && chatIds.length ? t("feri.tuning.chatsPicked", { count: chatIds.length }) : t("feri.tuning.fromChatsDescription")} layout="toggle">
            <ToggleWithLabel checked={fromChats} onChange={setFromChats} />
          </SettingsRow>
          {fromChats && <ChatPicker value={chatIds} onChange={setChatIds} />}
        </div>
      </section>

      <SettingsSection title={t("feri.tuning.settingsTitle")} description={t("feri.tuning.settingsDescription")}>
        <SettingsRow title={t("feri.tuning.name")} controlAlign="end">
          <Input
            value={name}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder={t("feri.tuning.namePlaceholder")}
            className="w-[260px] font-mono"
          />
        </SettingsRow>
        <SettingsRow title={t("feri.tuning.strength")} description={t("feri.tuning.strengthDescription")} controlAlign="end">
          <SettingsChoiceGroup
            label={t("feri.tuning.strength")}
            value={strength}
            onValueChange={(v) => setStrength(v as Strength)}
            options={[
              { value: "l", label: t("feri.tuning.light") },
              { value: "m", label: t("feri.tuning.medium") },
              { value: "s", label: t("feri.tuning.strong") },
            ]}
            className="w-[260px]"
          />
        </SettingsRow>
        <SettingsRow title={t("feri.tuning.autoStop")} description={t("feri.tuning.autoStopDescription")} layout="toggle">
          <ToggleWithLabel checked={autoStop} onChange={setAutoStop} />
        </SettingsRow>
        <SettingsRow title={t("feri.tuning.duration")} controlAlign="end">
          <span className="text-right text-xs text-muted-foreground">
            {t("feri.tuning.durationValue", { duration: t("feri.tuning.upTo", { duration: duration(minutes) }), memory })}
          </span>
        </SettingsRow>
      </SettingsSection>
      <div className="-mt-4 space-y-3">
        <div className="flex items-center gap-4 pt-1">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${active ? percent : 0}%`, background: GREEN }} />
            </div>
            <div className="flex justify-between gap-2 text-[11px] tabular-nums text-muted-foreground">
              <span>{t("feri.tuning.barStart")}</span>
              <span>{active ? (eta ? t("feri.tuning.barRunning", { percent, eta }) : `${percent} %`) : t("feri.tuning.barIdle")}</span>
              <span>{t("feri.tuning.barEnd", { duration: duration(minutes) })}</span>
            </div>
          </div>
          <span className="shrink-0">
            {active ? (
              stopButton
            ) : (
              <Button size="sm" disabled={!base || starting} onClick={() => void start()}>
                <Brain data-icon="inline-start" />
                {t("feri.tuning.start")}
              </Button>
            )}
          </span>
        </div>
        {asking && active && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
            <div className="min-w-0">
              <div className="text-sm font-medium">{t("feri.tuning.stopTitle")}</div>
              <p className="text-xs text-muted-foreground">{t("feri.tuning.stopDescription", { percent })}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="w-[104px]" onClick={() => setAsking(false)}>
                {t("feri.tuning.keepRunning")}
              </Button>
              <Button variant="ghost" size="sm" className="w-24 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => void stop(false)}>
                {t("feri.tuning.discard")}
              </Button>
              <Button size="sm" onClick={() => void stop(true)}>
                {t("feri.tuning.keep")}
              </Button>
            </div>
          </div>
        )}
      </div>

      <CompareSection tuned={tuned.data?.models ?? []} />

      <TunedList models={tuned.data?.models ?? []} onChanged={() => refresh("tuned", "registered")} />

      <InfoButton open={infoOpen} onToggle={() => setInfoOpen((v) => !v)} />
    </SettingsPage>
  );
}

function ToggleWithLabel({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-end gap-2">
      <span className="text-xs text-muted-foreground">{checked ? t("feri.common.on") : t("feri.common.off")}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function ChatPicker({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) {
  const chats = useQuery(chatListQuery);
  const list = (chats.data ?? []).slice(0, 200);
  const set = new Set(value);
  return (
    <div className="max-h-64 space-y-0.5 overflow-y-auto py-2">
      {list.map((chat) => (
        <label key={chat.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/50">
          <input
            type="checkbox"
            className="size-3.5 accent-[var(--primary)]"
            checked={set.has(chat.id)}
            onChange={(e) => {
              const next = new Set(set);
              if (e.target.checked) next.add(chat.id);
              else next.delete(chat.id);
              onChange([...next]);
            }}
          />
          <span className="min-w-0 flex-1 truncate">{chat.title || "—"}</span>
          <span className="text-xs text-muted-foreground">{new Date(chat.updatedAt).toLocaleDateString("de-DE")}</span>
        </label>
      ))}
    </div>
  );
}

function CompareSection({ tuned }: { tuned: TunedModel[] }) {
  const { t } = useTranslation();
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [answers, setAnswers] = useState<{ base: string; tuned: string } | null>(null);
  const [pick, setPick] = useState(0);
  const model = tuned[pick] ?? tuned[0];

  const compare = async () => {
    if (!model || !question.trim()) return;
    setBusy(true);
    setAnswers(null);
    try {
      setAnswers(await post<{ base: string; tuned: string }>("compare", { base: model.base, tuned: model.path, prompt: question }));
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    } finally {
      setBusy(false);
    }
  };

  const shortName = model ? model.name.replace(`${model.baseName} · `, "") : "";
  const card = (title: string, text: string) => (
    <div className="min-w-0 space-y-2 rounded-lg border p-3">
      <div className="text-xs font-medium text-muted-foreground">{title}</div>
      <p className="text-sm leading-6 whitespace-pre-wrap">{text}</p>
    </div>
  );

  return (
    <section className="@container space-y-3">
      <SectionTitle title={t("feri.tuning.testTitle")} description={t("feri.tuning.testDescription")} />
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void compare()}
            placeholder={t("feri.tuning.testPlaceholder")}
            className="flex-1"
          />
          <Button variant="outline" size="sm" className="w-[110px]" disabled={!model || busy || !question.trim()} onClick={() => void compare()}>
            {t("feri.tuning.compare")}
          </Button>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          {model ? (
            tuned.length > 1 ? (
              <select
                value={pick}
                onChange={(e) => { setPick(Number(e.target.value)); setAnswers(null); }}
                className="rounded-md border bg-transparent px-1.5 py-0.5 text-xs"
              >
                {tuned.map((m, i) => (
                  <option key={m.path} value={i}>
                    {t("feri.tuning.tunedModel", { name: m.name })}
                  </option>
                ))}
              </select>
            ) : (
              <span>{t("feri.tuning.tunedModel", { name: model.name })}</span>
            )
          ) : (
            <span>{t("feri.tuning.noTuned")}</span>
          )}
          {busy && <span>{t("feri.tuning.comparing")}</span>}
        </div>
        {answers && model && (
          <>
            <div className="grid gap-3 md:grid-cols-2">
              {card(t("feri.tuning.original", { name: model.baseName }), answers.base)}
              {card(t("feri.tuning.tuned", { name: shortName }), answers.tuned)}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.success(t("feri.tuning.voteThanks"))}>
                {t("feri.tuning.originalBetter")}
              </Button>
              <Button size="sm" onClick={() => toast.success(t("feri.tuning.voteThanks"))}>
                {t("feri.tuning.tunedBetter")}
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function TunedList({ models, onChanged }: { models: TunedModel[]; onChanged: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<string | null>(null);
  const [dest, setDest] = useState("~/Downloads");
  const [copied, setCopied] = useState<Record<string, string>>({});

  const remove = async (model: TunedModel) => {
    if (!window.confirm(t("feri.tuning.deleteConfirm", { name: model.name }))) return;
    await post("models/delete", { path: model.path }).catch(() => undefined);
    await unregisterLocalModel(model.path);
    onChanged();
  };

  const chooseFolder = async () => {
    const result = await post<{ path: string | null }>("choose-folder").catch(() => ({ path: null }));
    if (result.path) setDest(result.path.replace(/\/$/, ""));
  };

  const copy = async (model: TunedModel) => {
    try {
      await post("copy", { path: model.path, dest });
      setCopied((c) => ({ ...c, [model.path]: dest }));
      setOpen(null);
      toast.success(t("feri.tuning.copied", { dir: dest }));
    } catch (error) {
      toast.error(t("feri.common.error", { message: (error as Error).message }));
    }
  };

  const folderName = (model: TunedModel) => model.path.split("/").pop() ?? model.name;

  return (
    <section className="@container space-y-3">
      <SectionTitle title={t("feri.tuning.tunedTitle")} description={t("feri.tuning.tunedDescription")} />
      <div className="divide-y divide-border/70 border-y">
        {models.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t("feri.tuning.noTuned")}</p>}
        {models.map((m) => (
          <div key={m.path}>
            <div className="flex flex-wrap items-center gap-3 py-3">
              <Initials text={initialsOf(m.baseName || m.name)} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium leading-5">{m.name}</div>
                <p className="mt-0.5 truncate text-xs leading-5 text-muted-foreground" title={m.path}>
                  {t("feri.tuning.tunedMeta", {
                    date: new Date(m.created).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" }),
                    count: m.examples,
                    size: formatGb(m.sizeBytes),
                  })}
                  {copied[m.path] ? ` · ${t("feri.tuning.copyIn", { dir: copied[m.path] })}` : ""}
                </p>
              </div>
              <span className="flex shrink-0 gap-2">
                <Button variant="outline" size="sm" onClick={() => void post("reveal", { path: m.path })}>
                  {t("feri.tuning.showInFinder")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setOpen(open === m.path ? null : m.path)}>
                  {t("feri.tuning.copyTo")}
                </Button>
              </span>
              <StatusPill label={t("feri.local.inChat")} color={GREEN} />
              <Button variant="ghost" size="sm" className="w-24 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => void remove(m)}>
                <Trash2 data-icon="inline-start" />
                {t("feri.common.delete")}
              </Button>
            </div>
            {open === m.path && (
              <div className="mb-3 space-y-3 rounded-lg border bg-muted/30 p-3">
                <div className="text-sm font-medium">{t("feri.tuning.copyTitle")}</div>
                <p className="text-xs leading-5 text-muted-foreground">{t("feri.tuning.copyDescription")}</p>
                <div className="grid items-center gap-x-3 gap-y-2 text-xs" style={{ gridTemplateColumns: "90px minmax(0,1fr) auto" }}>
                  <span className="text-muted-foreground">{t("feri.tuning.targetFolder")}</span>
                  <span className="truncate font-mono">{dest}</span>
                  <Button variant="outline" size="sm" onClick={() => void chooseFolder()}>
                    {t("feri.common.change")}
                  </Button>
                  <span className="text-muted-foreground">{t("feri.tuning.folderName")}</span>
                  <span className="col-span-2 truncate font-mono">{folderName(m)}</span>
                  <span className="text-muted-foreground">{t("feri.tuning.contains")}</span>
                  <span className="col-span-2 text-muted-foreground">{t("feri.tuning.containsValue", { size: formatGb(m.sizeBytes) })}</span>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setOpen(null)}>
                    {t("feri.common.cancel")}
                  </Button>
                  <Button size="sm" onClick={() => void copy(m)}>
                    {t("feri.tuning.copy")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function InfoButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { t } = useTranslation();
  const block = (title: string, text: string) => (
    <div className="space-y-1">
      <div className="text-xs font-semibold">{title}</div>
      <div className="text-xs leading-5 text-muted-foreground">{text}</div>
    </div>
  );
  return (
    <>
      <button
        type="button"
        title={t("feri.common.info")}
        aria-label={t("feri.common.info")}
        onClick={onToggle}
        className="fixed right-6 bottom-6 z-40 inline-flex size-9 items-center justify-center rounded-full border bg-popover text-muted-foreground shadow-md motion-colors hover:text-foreground active:translate-y-px"
      >
        <Info className="size-5" />
      </button>
      {open && (
        <div className="fixed right-6 bottom-[72px] z-40 max-h-[calc(100vh-120px)] w-[340px] overflow-y-auto rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">{t("feri.tuning.infoTitle")}</span>
            <Button variant="ghost" size="icon-sm" aria-label={t("feri.common.close")} onClick={onToggle}>
              <X className="size-4" />
            </Button>
          </div>
          <div className="mt-3 space-y-3">
            {block(t("feri.tuning.infoWhat"), t("feri.tuning.infoWhatText"))}
            {block(t("feri.tuning.light"), t("feri.tuning.infoLight"))}
            {block(t("feri.tuning.medium"), t("feri.tuning.infoMedium"))}
            {block(t("feri.tuning.strong"), t("feri.tuning.infoStrong"))}
            {block(t("feri.tuning.autoStop"), t("feri.tuning.infoAutoStop"))}
            {block(t("feri.tuning.infoDuration"), t("feri.tuning.infoDurationText"))}
            {block(t("feri.tuning.infoPause"), t("feri.tuning.infoPauseText"))}
            {block(t("feri.tuning.infoTip"), t("feri.tuning.infoTipText"))}
          </div>
        </div>
      )}
    </>
  );
}

export type { TrainingState };
