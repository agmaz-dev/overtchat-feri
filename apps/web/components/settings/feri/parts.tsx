"use client";

import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

/** OvertChat Feri: small building blocks shared by the Feri settings pages. */

export const GREEN = "#4ade80";
export const GREY = "rgba(160,160,170,.45)";
export const BLUE = "#60a5fa";

export function StatusPill({ label, color }: { label: string; color: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground">
      <span className="size-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function CapChip({ label }: { label: string }) {
  return (
    <span className="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">
      {label}
    </span>
  );
}

export function Initials({ text, className }: { text: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground",
        className,
      )}
    >
      {text}
    </div>
  );
}

export function initialsOf(name: string): string {
  const letters = name.replace(/[^a-z0-9]/gi, "");
  return letters.slice(0, 2).toUpperCase() || "KI";
}

export interface ModelRow {
  key: string;
  ini: string;
  name: string;
  owner: React.ReactNode;
  id: string;
  caps: string;
  value: string;
  status?: React.ReactNode;
  action: React.ReactNode;
  query?: string;
}

const CAPS: [string, "vision" | "tools" | "thinking" | "code"][] = [
  ["v", "vision"],
  ["t", "tools"],
  ["d", "thinking"],
  ["c", "code"],
];

/** The model list used on Local models and in the OpenRouter catalog. */
export function ModelTable({
  rows,
  valueLabel,
  valueWidth,
  actionWidth,
  countLabel,
  bodyClassName,
  empty,
}: {
  rows: ModelRow[];
  valueLabel: string;
  valueWidth: number;
  actionWidth: number;
  countLabel?: string;
  bodyClassName?: string;
  empty?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const grid: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: `minmax(0,1fr) repeat(4,68px) ${valueWidth}px ${actionWidth}px`,
    columnGap: 8,
    alignItems: "center",
  };
  return (
    <div className="divide-y divide-border/70 overflow-x-auto border-y">
      <div className="min-w-[640px] py-2 text-[11px] font-medium text-muted-foreground" style={grid}>
        <span>{countLabel ?? t("feri.local.columns.model")}</span>
        {CAPS.map(([, key]) => (
          <span key={key} className="text-center">
            {t(`feri.local.columns.${key}`)}
          </span>
        ))}
        <span className="text-right">{valueLabel}</span>
        <span />
      </div>
      <div className={cn("min-w-[640px] divide-y divide-border/70", bodyClassName)}>
        {rows.length === 0 && empty}
        {rows.map((row) => (
          <div key={row.key} className="py-3" style={grid}>
            <div className="flex min-w-0 items-start gap-3">
              <Initials text={row.ini} className="mt-0.5" />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-foreground">{row.name}</div>
                <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                  {row.status}
                  <span className="truncate">{row.owner}</span>
                </div>
                <div className="mt-0.5 truncate font-mono text-xs text-muted-foreground" title={row.id}>
                  {row.id}
                </div>
              </div>
            </div>
            {CAPS.map(([letter, key]) => (
              <div key={key} className="flex justify-center">
                {row.caps.includes(letter) ? (
                  <CapChip label={t(`feri.local.columns.${key}`)} />
                ) : (
                  <span className="text-xs text-muted-foreground/40">–</span>
                )}
              </div>
            ))}
            <div className="text-right text-xs tabular-nums text-muted-foreground">{row.value}</div>
            <div className="flex justify-end">{row.action}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OfflineNotice({ error }: { error: unknown }) {
  const { t } = useTranslation();
  if (!error) return null;
  const offline = (error as { offline?: boolean }).offline;
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2.5 text-sm text-muted-foreground">
      {offline ? t("feri.common.serviceOffline") : t("feri.common.error", { message: (error as Error).message })}
    </div>
  );
}
