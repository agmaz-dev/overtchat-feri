"use client";

import { useMemo } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowUp, Folder, FolderPlus, Globe, Monitor } from "lucide-react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@/components/ui/radio-group";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { AgentLogo, useFoundAgents } from "@/components/settings/feri/AgentsOverview";
import { authClient } from "@/lib/auth/client";
import { newAgentComposerDraftScope, writeComposerDraft } from "@/lib/chat/composer-drafts";
import { recentAgentSetups } from "@/lib/agents/setups";
import { useAgentConnections } from "@/lib/queries/agentConnections";
import { useLocalModels } from "@/lib/feri/client";
import { useAdminModelConfigs } from "@/lib/queries/modelConfigs";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { cn } from "@/lib/utils";

type Role = "l" | "h" | "o";
type MemberId = "cc" | "cx" | "ag" | "he" | "lo" | "or";

/** Members OvertChat starts as agent sessions. Any other lead plans through
 *  one of them, which runs the commands for it. */
const PROVIDER: Partial<Record<MemberId, string>> = { cc: "claude", cx: "codex", he: "hermes" };
const DEFAULT_TEAM: Record<MemberId, Role> = { cc: "l", ag: "h", cx: "o", he: "o", lo: "o", or: "o" };

function helperCommand(id: MemberId, path: string | null | undefined, extra: { local?: string; openrouter?: string }): string {
  const bin = (fallback: string) => JSON.stringify(path ?? fallback);
  switch (id) {
    case "cc":
      return `${bin("claude")} -p --permission-mode acceptEdits "<Teilaufgabe>"`;
    case "cx":
      return `${bin("codex")} exec --full-auto "<Teilaufgabe>"`;
    case "ag":
      return `${bin("agy")} -p --dangerously-skip-permissions "<Teilaufgabe>"  (Recherche mit Google-Suche; Unteragenten je Auftrag selbst wählen, höchstens 12)`;
    case "he":
      return `${bin("hermes")} -z "<Teilaufgabe>"`;
    case "lo":
      return `curl -s http://127.0.0.1:5095/v1/chat/completions -H "Authorization: Bearer $(cat ~/.local/share/overtchat/local-ai/token)" -H "Content-Type: application/json" -d '{"model": ${JSON.stringify(extra.local ?? "")}, "messages": [{"role": "user", "content": "<Teilaufgabe>"}]}'`;
    case "or":
      return `curl -s https://openrouter.ai/api/v1/chat/completions -H "Authorization: Bearer $OPENROUTER_API_KEY" -H "Content-Type: application/json" -d '{"model": ${JSON.stringify(extra.openrouter ?? "")}, "messages": [{"role": "user", "content": "<Teilaufgabe>"}]}'`;
  }
}

/** OvertChat Feri: a team of agents – one lead, helpers working in parallel. */
export function TeamView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const connections = useAgentConnections();
  const agents = useFoundAgents();
  const local = useLocalModels();
  const { data: configs = [] } = useAdminModelConfigs();
  const [team, setTeam] = useLocalStorage<Record<MemberId, Role>>("feri.team", DEFAULT_TEAM);
  const [folder, setFolder] = useLocalStorage<string>("feri.teamFolder", "");
  // Kept across pages, so picking a folder first does not lose the text.
  const [task, setTask] = useLocalStorage<string>("feri.teamTask", "");

  const setups = useMemo(() => recentAgentSetups(connections.data ?? [], t), [connections.data, t]);
  const folders = useMemo(() => [...new Map(setups.map((s) => [s.workspacePath, s])).values()], [setups]);
  const current = folders.find((f) => f.workspacePath === folder) ?? folders[0];

  const localModel = local.data?.models[0];
  const orModel = configs.find((c) => c.providerId === "openrouter");
  const pathOf = (id: MemberId) => agents.data?.find((a) => a.id === id)?.path;

  const members: { id: MemberId; name: string; icon: React.ReactNode; note?: string; chip?: string }[] = [
    { id: "cc", name: "Claude Code", icon: <AgentLogo id="cc" className="size-4" /> },
    { id: "cx", name: "Codex", icon: <AgentLogo id="cx" className="size-4" /> },
    { id: "ag", name: "Gemini / Antigravity", icon: <AgentLogo id="ag" className="size-4" />, note: t("feri.agents.agyTeamNote") },
    { id: "he", name: "Hermes", icon: <AgentLogo id="he" className="size-4" /> },
    {
      id: "lo",
      name: t("feri.agents.localModel"),
      icon: <Monitor className="size-4" />,
      chip: localModel ? `${localModel.name} · ${t("feri.agents.localModelNote")}` : t("feri.agents.noModel"),
    },
    {
      id: "or",
      name: t("feri.agents.openRouter"),
      icon: <Globe className="size-4" />,
      chip: orModel ? `${orModel.model.split("/").pop()} · ${t("feri.agents.openRouterNote")}` : t("feri.agents.noModel"),
    },
  ];
  const available = (id: MemberId) =>
    id === "lo" ? !!localModel : id === "or" ? !!orModel : !!pathOf(id) || agents.isPending;

  const lead = (Object.keys(team) as MemberId[]).find((k) => team[k] === "l");
  const helpers = (Object.keys(team) as MemberId[]).filter((k) => team[k] === "h" && available(k) && k !== lead);
  /** The agent session that runs the team: the lead itself, or the first installed agent. */
  const runner = lead && PROVIDER[lead] ? lead : (["cc", "cx", "he"] as MemberId[]).find((id) => !!pathOf(id));
  const nameOf = (id?: MemberId) => members.find((m) => m.id === id)?.name;

  const setRole = (id: MemberId, role: Role) => {
    const next = { ...team };
    if (role === "l") for (const k of Object.keys(next) as MemberId[]) if (next[k] === "l") next[k] = "h";
    next[id] = role;
    setTeam(next);
  };

  const start = () => {
    if (!lead || !task.trim() || !session?.user.id) return;
    if (!current) {
      toast.notice({ title: t("feri.agents.needFolder") });
      void navigate({ to: "/settings/connections", search: { add: "1" } });
      return;
    }
    if (!available(lead) || !runner) {
      toast.error({ title: t("feri.agents.leadUnavailable", { name: nameOf(lead) }) });
      return;
    }
    const command = (id: MemberId) => helperCommand(id, pathOf(id), { local: localModel?.path, openrouter: orModel?.model });
    const lines = helpers.map((id) => `- ${nameOf(id)}: ${command(id)}`);
    const intro =
      runner === lead
        ? ["Du leitest ein Team. Plane den Auftrag, teile ihn in Teilaufgaben und gib sie an die Helfer weiter."]
        : [
            `Leiter des Teams ist ${nameOf(lead)}. Du führst nur aus: Lass zuerst ${nameOf(lead)} den Auftrag planen und in Teilaufgaben für die Helfer aufteilen, mit diesem Aufruf im Terminal:`,
            `  ${command(lead)}`,
            `Halte dich an den Plan von ${nameOf(lead)}, frag ${nameOf(lead)} bei Entscheidungen erneut und lass das Ergebnis am Ende von ${nameOf(lead)} prüfen.`,
          ];
    const prompt = [
      task.trim(),
      "",
      "---",
      ...intro,
      "Jeder Helfer, der Dateien ändert, arbeitet in einer eigenen Kopie (git worktree in einem Nachbarordner); danach prüfst du alles und führst es zusammen.",
      "Starte Helfer parallel im Hintergrund, sammle ihre Ausgaben und berichte am Ende kurz, wer was erledigt hat.",
      lines.length ? "Helfer und ihr Aufruf im Terminal:" : "Es sind keine Helfer eingeschaltet; erledige den Auftrag selbst.",
      ...lines,
    ].join("\n");
    writeComposerDraft(session.user.id, newAgentComposerDraftScope(), prompt);
    setTask("");
    void navigate({ to: "/agents/new", search: { workspaceId: current.workspaceId, provider: PROVIDER[runner] } });
    toast.notice({ title: t("feri.agents.leads", { name: nameOf(lead), count: helpers.length }) });
  };

  const RADIO =
    "flex min-h-6 min-w-0 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-medium text-muted-foreground motion-colors outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:bg-background data-checked:text-foreground data-checked:shadow-xs data-disabled:cursor-default data-disabled:opacity-40";

  return (
    <div className="flex flex-1 flex-col items-center overflow-y-auto px-6 pb-8" style={{ paddingTop: "6vh" }}>
      <div className="w-full max-w-2xl space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{t("feri.agents.teamTitle")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("feri.agents.teamDescription")}</p>
        </div>
        <div className="rounded-xl border bg-card">
          <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
            <span className="text-sm font-medium">{t("feri.agents.team")}</span>
            {folders.length > 0 ? (
              <label className="inline-flex max-w-[60%] items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs text-muted-foreground">
                <Folder className="size-3.5 shrink-0" />
                <select
                  value={current?.workspacePath}
                  onChange={(e) => setFolder(e.target.value)}
                  className="min-w-0 truncate bg-transparent outline-none"
                >
                  {folders.map((f) => (
                    <option key={f.workspacePath} value={f.workspacePath}>
                      {f.workspacePath.replace(/^\/Users\/[^/]+/, "~")}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <Link to="/settings/connections" search={{ add: "1" }} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                <FolderPlus data-icon="inline-start" />
                {t("feri.agents.pickFolder")}
              </Link>
            )}
          </div>
          <div className="divide-y divide-border/70">
            {members.map((m) => {
              const role = team[m.id] ?? "o";
              const ok = available(m.id);
              const off = role === "o" || !ok;
              return (
                <div key={m.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span
                    className={cn("size-2 shrink-0 rounded-full", off ? "bg-red-500" : "bg-green-400")}
                    title={off ? t("feri.agents.stopped") : t("feri.common.ready")}
                  />
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-background">{m.icon}</div>
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-sm">
                      {m.name}
                      {m.note && <span className="text-xs text-muted-foreground"> · {m.note}</span>}
                    </span>
                    {m.chip && (
                      <span className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-[11px] text-muted-foreground">
                        {m.chip}
                      </span>
                    )}
                  </div>
                  <RadioGroup
                    aria-label={m.name}
                    value={role}
                    onValueChange={(v) => setRole(m.id, v as Role)}
                    className="grid w-[198px] auto-cols-fr grid-flow-col gap-0.5 rounded-lg border bg-muted/30 p-0.5"
                  >
                    <Radio.Root value="l" className={RADIO}>{t("feri.agents.lead")}</Radio.Root>
                    <Radio.Root value="h" className={RADIO}>{t("feri.agents.helper")}</Radio.Root>
                    <Radio.Root value="o" className={RADIO}>{t("feri.agents.off")}</Radio.Root>
                  </RadioGroup>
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
                start();
              }
            }}
            placeholder={t("feri.agents.taskPlaceholder", { name: nameOf(lead) ?? "…" })}
            className="w-full resize-none border-0 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-accent/50 px-2 py-0.5 text-xs text-muted-foreground">
              {!lead
                ? t("feri.agents.noLead")
                : !current
                  ? t("feri.agents.noFolder")
                  : t("feri.agents.leads", { name: nameOf(lead), count: helpers.length })}
            </span>
            <button
              type="button"
              onClick={start}
              disabled={!lead || !task.trim()}
              aria-label={t("feri.tuning.start")}
              className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground motion-colors active:translate-y-px disabled:opacity-40"
            >
              <ArrowUp className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
