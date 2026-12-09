"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUp, ChevronDown, FolderOpen, FolderPlus, Globe, Monitor, Square } from "lucide-react";
import { Radio } from "@base-ui/react/radio";
import { Streamdown } from "streamdown";
import { MESSAGE_MARKDOWN_PLUGINS } from "@/lib/chat/markdown";
import { RadioGroup } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { AgentLogo, useFoundAgents } from "@/components/settings/feri/AgentsOverview";
import {
  post,
  useLocalModels,
  useTeamRuns,
  type TeamMember,
  type TeamMemberId,
  type TeamRun,
} from "@/lib/feri/client";
import { useAdminModelConfigs } from "@/lib/queries/modelConfigs";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { cn } from "@/lib/utils";

type Role = "l" | "h" | "o";
type Mode = "team" | "single";

const ORDER: TeamMemberId[] = ["cc", "cx", "ag", "he", "lo", "or"];
const DEFAULT_TEAM: Record<TeamMemberId, Role> = { cc: "l", ag: "h", cx: "o", he: "o", lo: "o", or: "o" };
const DEFAULT_SINGLE: Record<TeamMemberId, boolean> = { cc: true, cx: false, ag: false, he: false, lo: false, or: false };

const RADIO =
  "flex min-h-6 min-w-0 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-medium text-muted-foreground motion-colors outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:bg-background data-checked:text-foreground data-checked:shadow-xs data-disabled:cursor-default data-disabled:opacity-40";
const SELECT =
  "max-w-full truncate rounded-md border bg-transparent px-1.5 py-0.5 text-[11px] text-muted-foreground outline-none";

/** OvertChat Feri: agents alone, as a team with a lead, or each with its own task. */
export function TeamView() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const agents = useFoundAgents();
  const local = useLocalModels();
  const runs = useTeamRuns();
  const { data: configs = [] } = useAdminModelConfigs();

  const [mode, setMode] = useLocalStorage<Mode>("feri.teamMode", "team");
  const [team, setTeam] = useLocalStorage<Record<TeamMemberId, Role>>("feri.team", DEFAULT_TEAM);
  const [single, setSingle] = useLocalStorage<Record<TeamMemberId, boolean>>("feri.teamSingle", DEFAULT_SINGLE);
  const [tasks, setTasks] = useLocalStorage<Partial<Record<TeamMemberId, string>>>("feri.teamTasks", {});
  const [task, setTask] = useLocalStorage<string>("feri.teamTask", "");
  const [folder, setFolder] = useLocalStorage<string>("feri.teamFolderPath", "");
  const [localPick, setLocalPick] = useLocalStorage<string>("feri.teamLocalModel", "");
  const [orPick, setOrPick] = useLocalStorage<string>("feri.teamOpenRouterModel", "");
  const [sending, setSending] = useState(false);

  const localModels = local.data?.models ?? [];
  const localModel = localModels.find((m) => m.path === localPick) ?? localModels[0];
  const orModels = configs.filter((c) => c.providerId === "openrouter");
  const orModel = orModels.find((c) => c.model === orPick) ?? orModels[0];
  const pathOf = (id: TeamMemberId) => agents.data?.find((a) => a.id === id)?.path;
  const available = (id: TeamMemberId) =>
    id === "lo" ? !!localModel : id === "or" ? !!orModel : !!pathOf(id) || agents.isPending;

  const names: Record<TeamMemberId, string> = {
    cc: "Claude Code",
    cx: "Codex",
    ag: "Gemini / Antigravity",
    he: "Hermes",
    lo: t("feri.agents.localModel"),
    or: t("feri.agents.openRouter"),
  };
  const icon = (id: TeamMemberId) =>
    id === "lo" ? <Monitor className="size-4" /> : id === "or" ? <Globe className="size-4" /> : <AgentLogo id={id} className="size-4" />;

  const lead = ORDER.find((id) => team[id] === "l");
  const helpers = ORDER.filter((id) => team[id] === "h" && id !== lead);
  const active = ORDER.filter((id) => single[id]);

  const setRole = (id: TeamMemberId, role: Role) => {
    const next = { ...team };
    if (role === "l") for (const k of ORDER) if (next[k] === "l") next[k] = "h";
    next[id] = role;
    setTeam(next);
  };

  const status = (() => {
    if (mode === "team") {
      if (!lead) return t("feri.agents.noLead");
      if (!helpers.length) return t("feri.agents.alone", { name: names[lead] });
      return t("feri.agents.leads", { name: names[lead], count: helpers.length });
    }
    if (!active.length) return t("feri.agents.noneActive");
    if (active.length === 1) return t("feri.agents.alone", { name: names[active[0]] });
    return t("feri.agents.activeCount", { count: active.length });
  })();

  const canSend =
    !sending &&
    (mode === "team"
      ? !!lead && !!task.trim()
      : active.length > 0 && active.every((id) => (tasks[id] ?? "").trim() || task.trim()));

  const start = async () => {
    if (!canSend) return;
    const members =
      mode === "team"
        ? [{ id: lead!, role: "l" as const }, ...helpers.map((id) => ({ id, role: "h" as const }))]
        : active.map((id) => ({ id, role: "h" as const, task: (tasks[id] ?? "").trim() }));
    setSending(true);
    try {
      await post("team/start", {
        mode,
        task: task.trim(),
        members,
        folder: folder || undefined,
        localModel: localModel?.path,
        openrouterModel: orModel?.model,
      });
      setTask("");
      if (mode === "single") setTasks({});
      toast.success({ title: t("feri.agents.started") });
      void queryClient.invalidateQueries({ queryKey: ["feri", "team-runs"] });
    } catch (error) {
      toast.error({ title: error instanceof Error ? error.message : String(error) });
    } finally {
      setSending(false);
    }
  };

  const pickFolder = async () => {
    try {
      const result = await post<{ path: string | null }>("choose-folder");
      if (result.path) setFolder(result.path.replace(/\/$/, ""));
    } catch {
      toast.error({ title: t("feri.agents.offlineTeam") });
    }
  };

  const latest = runs.data?.runs[0];

  return (
    <div className="flex flex-1 flex-col items-center overflow-y-auto px-6 pb-8" style={{ paddingTop: "6vh" }}>
      <div className="w-full max-w-2xl space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{t("feri.agents.teamTitle")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("feri.agents.teamDescription")}</p>
        </div>

        <div className="rounded-xl border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
            <RadioGroup
              aria-label={t("feri.agents.team")}
              value={mode}
              onValueChange={(v) => setMode(v as Mode)}
              className="grid w-[180px] auto-cols-fr grid-flow-col gap-0.5 rounded-lg border bg-muted/30 p-0.5"
            >
              <Radio.Root value="team" className={RADIO}>{t("feri.agents.modeTeam")}</Radio.Root>
              <Radio.Root value="single" className={RADIO}>{t("feri.agents.modeSingle")}</Radio.Root>
            </RadioGroup>
            <div className="flex min-w-0 items-center gap-1.5">
              <Button variant="outline" size="sm" className="min-w-0" onClick={() => void pickFolder()} title={folder || undefined}>
                <FolderPlus data-icon="inline-start" />
                <span className="truncate">
                  {folder ? folder.replace(/^\/Users\/[^/]+/, "~") : t("feri.agents.folderAuto")}
                </span>
              </Button>
              {folder && (
                <Button variant="ghost" size="sm" onClick={() => setFolder("")}>
                  {t("feri.agents.folderReset")}
                </Button>
              )}
            </div>
          </div>

          <div className="divide-y divide-border/70">
            {ORDER.map((id) => {
              const ok = available(id);
              const on = mode === "team" ? (team[id] ?? "o") !== "o" : !!single[id];
              return (
                <div key={id} className="px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn("size-2 shrink-0 rounded-full", on && ok ? "bg-green-400" : "bg-red-500")}
                      title={!ok ? t("feri.agents.leadUnavailable", { name: names[id] }) : on ? t("feri.common.ready") : t("feri.agents.stopped")}
                    />
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-background">{icon(id)}</div>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-sm">
                        {names[id]}
                        {id === "ag" && <span className="text-xs text-muted-foreground"> · {t("feri.agents.agyTeamNote")}</span>}
                      </span>
                      {id === "lo" && (
                        localModels.length ? (
                          <select aria-label={names.lo} value={localModel?.path} onChange={(e) => setLocalPick(e.target.value)} className={cn(SELECT, "mt-0.5")}>
                            {localModels.map((m) => <option key={m.path} value={m.path}>{m.name}</option>)}
                          </select>
                        ) : (
                          <span className="mt-0.5 inline-flex rounded-md border px-1.5 py-0.5 text-[11px] text-muted-foreground">{t("feri.agents.noModel")}</span>
                        )
                      )}
                      {id === "or" && (
                        orModels.length ? (
                          <select aria-label={names.or} value={orModel?.model} onChange={(e) => setOrPick(e.target.value)} className={cn(SELECT, "mt-0.5")}>
                            {orModels.map((c) => <option key={c.id} value={c.model}>{c.model.split("/").pop()}</option>)}
                          </select>
                        ) : (
                          <span className="mt-0.5 inline-flex rounded-md border px-1.5 py-0.5 text-[11px] text-muted-foreground">{t("feri.agents.noModel")}</span>
                        )
                      )}
                    </div>
                    {mode === "team" ? (
                      <RadioGroup
                        aria-label={names[id]}
                        value={team[id] ?? "o"}
                        onValueChange={(v) => setRole(id, v as Role)}
                        className="grid w-[198px] auto-cols-fr grid-flow-col gap-0.5 rounded-lg border bg-muted/30 p-0.5"
                      >
                        <Radio.Root value="l" className={RADIO}>{t("feri.agents.lead")}</Radio.Root>
                        <Radio.Root value="h" className={RADIO}>{t("feri.agents.helper")}</Radio.Root>
                        <Radio.Root value="o" className={RADIO}>{t("feri.agents.off")}</Radio.Root>
                      </RadioGroup>
                    ) : (
                      <RadioGroup
                        aria-label={names[id]}
                        value={single[id] ? "on" : "off"}
                        onValueChange={(v) => setSingle({ ...single, [id]: v === "on" })}
                        className="grid w-[132px] auto-cols-fr grid-flow-col gap-0.5 rounded-lg border bg-muted/30 p-0.5"
                      >
                        <Radio.Root value="on" className={RADIO}>{t("feri.agents.on")}</Radio.Root>
                        <Radio.Root value="off" className={RADIO}>{t("feri.agents.off")}</Radio.Root>
                      </RadioGroup>
                    )}
                  </div>
                  {mode === "single" && single[id] && (
                    <input
                      value={tasks[id] ?? ""}
                      onChange={(e) => setTasks({ ...tasks, [id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void start();
                        }
                      }}
                      placeholder={t("feri.agents.rowTask", { name: names[id] })}
                      className="mt-2 ml-[52px] w-[calc(100%-52px)] rounded-md border bg-background px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-3xl border bg-background px-3.5 pt-3.5 pb-2.5 shadow-sm">
          <textarea
            rows={2}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void start();
              }
            }}
            placeholder={
              mode === "team"
                ? t("feri.agents.taskPlaceholder", { name: lead ? names[lead] : "…" })
                : t("feri.agents.commonTask")
            }
            className="w-full resize-none border-0 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-accent/50 px-2 py-0.5 text-xs text-muted-foreground">
              {status}
            </span>
            <button
              type="button"
              onClick={() => void start()}
              disabled={!canSend}
              aria-label={t("feri.agents.send")}
              className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground motion-colors active:translate-y-px disabled:opacity-40"
            >
              <ArrowUp className="size-4" />
            </button>
          </div>
        </div>

        {latest && <RunCard run={latest} />}
      </div>
    </div>
  );
}

function RunCard({ run }: { run: TeamRun }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const running = run.status === "running";
  const lead = run.mode === "team" ? run.members.find((m) => m.role === "l") : undefined;
  const final = lead && lead.status === "done" && !running ? lead.result : null;

  const stop = async () => {
    try {
      await post("team/stop", { id: run.id });
      void queryClient.invalidateQueries({ queryKey: ["feri", "team-runs"] });
    } catch (error) {
      toast.error({ title: error instanceof Error ? error.message : String(error) });
    }
  };

  return (
    <div className="rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5">
        <div className="min-w-0">
          <span className="text-sm font-medium">{t("feri.agents.progress")}</span>
          {run.task && <p className="truncate text-xs text-muted-foreground">{run.task}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => void post("reveal", { path: run.folder }).catch(() => undefined)}>
            <FolderOpen data-icon="inline-start" />
            {t("feri.agents.openFolder")}
          </Button>
          {running && (
            <Button variant="outline" size="sm" onClick={() => void stop()}>
              <Square data-icon="inline-start" />
              {t("feri.agents.stop")}
            </Button>
          )}
        </div>
      </div>
      <div className="divide-y divide-border/70">
        {run.members.map((m) => <MemberRow key={m.id} member={m} mode={run.mode} />)}
      </div>
      {final && (
        <div className="border-t px-4 py-3">
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t("feri.agents.result")}</p>
          <div className="max-h-[480px] overflow-y-auto select-text">
            <Streamdown className="font-sans space-y-2 text-sm leading-relaxed" plugins={MESSAGE_MARKDOWN_PLUGINS} mode="static">
              {final}
            </Streamdown>
          </div>
        </div>
      )}
    </div>
  );
}

function MemberRow({ member: m, mode }: { member: TeamMember; mode: TeamRun["mode"] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label =
    m.status === "running"
      ? m.phase === "plan"
        ? t("feri.agents.planning")
        : m.phase === "final"
          ? t("feri.agents.combining")
          : t("feri.agents.working")
      : m.status === "done"
        ? t("feri.agents.done")
        : m.status === "error"
          ? t("feri.agents.failed")
          : t("feri.agents.waiting");
  // In a team the lead's answer is shown once below; a helper's answer opens here.
  const body = m.status === "error" ? m.error : m.status === "done" ? (mode === "team" && m.role === "l" ? null : m.result) : m.output;
  return (
    <div className="px-4 py-2">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 text-left" disabled={!body}>
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            m.status === "running" && "animate-pulse bg-green-400",
            m.status === "done" && "bg-green-400",
            m.status === "error" && "bg-red-500",
            m.status === "waiting" && "bg-muted-foreground/40",
          )}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm">
            {m.name}
            {mode === "team" && (
              <span className="text-xs text-muted-foreground"> · {m.role === "l" ? t("feri.agents.lead") : t("feri.agents.helper")}</span>
            )}
          </span>
          {m.task && <span className="block truncate text-xs text-muted-foreground">{m.task}</span>}
        </span>
        <span className={cn("shrink-0 text-xs", m.status === "error" ? "text-destructive" : "text-muted-foreground")}>{label}</span>
        {body && <ChevronDown className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />}
      </button>
      {open && body && (
        <div className="mt-2 ml-5 max-h-[320px] overflow-y-auto rounded-md border bg-background px-2.5 py-2 text-xs select-text">
          {m.status === "done" ? (
            <Streamdown className="font-sans space-y-2 text-[13px] leading-relaxed" plugins={MESSAGE_MARKDOWN_PLUGINS} mode="static">
              {body}
            </Streamdown>
          ) : (
            <span className="whitespace-pre-wrap">{body}</span>
          )}
        </div>
      )}
    </div>
  );
}
